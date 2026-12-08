#!/usr/bin/env swift
// Prepares web-ready media from products/ into assets/media/.
//
//   swift scripts/prepare-media.swift
//
// Images (.png .jpg .jpeg .heic .webp) → assets/media/<slug>.jpg
//   flattened onto white, longest edge capped at 1600 px (never upscaled), JPEG q 0.86
// Videos (.mov .mp4 .m4v) → assets/media/<slug>.mp4 + <slug>-poster.jpg
//   H.264 High, ~3 Mbps, audio removed, fast-start; the poster is the first frame
//
// Originals in products/ are never modified. Files are skipped when the output is newer.

import AVFoundation
import AppKit
import Foundation

let fm = FileManager.default
let root = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : fm.currentDirectoryPath)
let srcDir = root.appendingPathComponent("products")
let outDir = root.appendingPathComponent("assets/media")
try! fm.createDirectory(at: outDir, withIntermediateDirectories: true)

/// Seconds to drop from the start of a video (blank lead-in), keyed by slug.
let trimStart: [String: Double] = ["silica-gel-1": 0.4]
let videoBitrate = 3_000_000
let maxImageEdge = 1600

func slug(_ url: URL) -> String {
    url.deletingPathExtension().lastPathComponent.lowercased()
        .replacingOccurrences(of: " ", with: "-")
        .replacingOccurrences(of: "_", with: "-")
}

func modified(_ url: URL) -> Date? {
    (try? fm.attributesOfItem(atPath: url.path))?[.modificationDate] as? Date
}

func isStale(_ output: URL, source: URL) -> Bool {
    guard let o = modified(output), let s = modified(source) else { return true }
    return o < s
}

func writeJPEG(_ image: CGImage, to url: URL, quality: Double) {
    // Flatten onto white so transparent PNG areas don't turn black.
    let w = image.width, h = image.height
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
                        space: CGColorSpace(name: CGColorSpace.sRGB)!,
                        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
    ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
    ctx.interpolationQuality = .high
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    let data = rep.representation(using: .jpeg, properties: [.compressionFactor: quality])!
    try! data.write(to: url)
}

func processImage(_ url: URL) {
    let dst = outDir.appendingPathComponent(slug(url) + ".jpg")
    guard isStale(dst, source: url) else { print("  skip  \(dst.lastPathComponent)"); return }
    guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
          let props = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
          let pw = props[kCGImagePropertyPixelWidth] as? Int, let ph = props[kCGImagePropertyPixelHeight] as? Int
    else { print("  !! could not read \(url.lastPathComponent)"); return }
    let opts: [CFString: Any] = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: min(maxImageEdge, max(pw, ph)),
    ]
    guard let cg = CGImageSourceCreateThumbnailAtIndex(source, 0, opts as CFDictionary) else { return }
    writeJPEG(cg, to: dst, quality: 0.86)
    print("  image \(dst.lastPathComponent)  \(cg.width)×\(cg.height)")
}

func transcode(_ url: URL, to dst: URL, from start: Double) throws {
    let asset = AVURLAsset(url: url)
    guard let track = asset.tracks(withMediaType: .video).first else { return }
    let reader = try AVAssetReader(asset: asset)
    reader.timeRange = CMTimeRange(start: CMTime(seconds: start, preferredTimescale: 600), end: asset.duration)
    let output = AVAssetReaderTrackOutput(track: track, outputSettings: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    ])
    reader.add(output)

    try? fm.removeItem(at: dst)
    let writer = try AVAssetWriter(outputURL: dst, fileType: .mp4)
    writer.shouldOptimizeForNetworkUse = true
    let size = track.naturalSize
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: Int(size.width),
        AVVideoHeightKey: Int(size.height),
        AVVideoCompressionPropertiesKey: [
            AVVideoAverageBitRateKey: videoBitrate,
            AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
            AVVideoMaxKeyFrameIntervalKey: 48,
        ],
    ])
    input.expectsMediaDataInRealTime = false
    input.transform = track.preferredTransform
    writer.add(input)

    reader.startReading()
    writer.startWriting()
    writer.startSession(atSourceTime: .zero)

    let done = DispatchSemaphore(value: 0)
    var offset: CMTime?
    input.requestMediaDataWhenReady(on: DispatchQueue(label: "encode")) {
        while input.isReadyForMoreMediaData {
            guard let sample = output.copyNextSampleBuffer() else {
                input.markAsFinished()
                writer.finishWriting { done.signal() }
                return
            }
            // Re-time so the trimmed clip starts at zero (no edit list in the file).
            let pts = CMSampleBufferGetPresentationTimeStamp(sample)
            if offset == nil { offset = pts }
            var timing = CMSampleTimingInfo(duration: CMSampleBufferGetDuration(sample),
                                            presentationTimeStamp: CMTimeSubtract(pts, offset!),
                                            decodeTimeStamp: .invalid)
            var retimed: CMSampleBuffer?
            CMSampleBufferCreateCopyWithNewTiming(allocator: nil, sampleBuffer: sample, sampleTimingEntryCount: 1,
                                                  sampleTimingArray: &timing, sampleBufferOut: &retimed)
            if let retimed { input.append(retimed) }
        }
    }
    done.wait()
    if writer.status != .completed { throw writer.error ?? NSError(domain: "encode", code: 1) }
}

func processVideo(_ url: URL) {
    let name = slug(url)
    let dst = outDir.appendingPathComponent(name + ".mp4")
    let poster = outDir.appendingPathComponent(name + "-poster.jpg")
    guard isStale(dst, source: url) || isStale(poster, source: url) else { print("  skip  \(dst.lastPathComponent)"); return }
    do {
        try transcode(url, to: dst, from: trimStart[name] ?? 0)
        let gen = AVAssetImageGenerator(asset: AVURLAsset(url: dst))
        gen.appliesPreferredTrackTransform = true
        gen.requestedTimeToleranceBefore = .zero
        gen.requestedTimeToleranceAfter = .zero
        let frame = try gen.copyCGImage(at: .zero, actualTime: nil)
        writeJPEG(frame, to: poster, quality: 0.82)
        let mb = Double((try? fm.attributesOfItem(atPath: dst.path)[.size] as? Int) ?? 0) / 1_048_576
        print(String(format: "  video %@  %.1f MB  (+ poster)", dst.lastPathComponent, mb))
    } catch {
        print("  !! \(url.lastPathComponent): \(error)")
    }
}

let files = (try? fm.contentsOfDirectory(at: srcDir, includingPropertiesForKeys: nil)) ?? []
print("Preparing media from \(srcDir.path)")
for url in files.sorted(by: { $0.lastPathComponent < $1.lastPathComponent }) {
    switch url.pathExtension.lowercased() {
    case "png", "jpg", "jpeg", "heic", "webp": processImage(url)
    case "mov", "mp4", "m4v": processVideo(url)
    default: continue
    }
}
print("Done → \(outDir.path)")
