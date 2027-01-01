// Line-level OCR for scanned book pages using macOS Vision.
// Usage: ocr_vision <image.jpg> [image2.jpg ...]
// Writes <image>.json containing [[x, y, w, h, text], ...] in 0..1000 permille
// coordinates with top-left origin.

import Foundation
import Vision
import AppKit

func ocr(_ path: String) {
    guard let image = NSImage(contentsOfFile: path),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        fputs("cannot load \(path)\n", stderr)
        return
    }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["en-US", "zh-Hans"]
    request.usesLanguageCorrection = true
    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    do {
        try handler.perform([request])
    } catch {
        fputs("ocr failed \(path): \(error)\n", stderr)
        return
    }
    var lines: [[Any]] = []
    for observation in request.results ?? [] {
        guard let candidate = observation.topCandidates(1).first else { continue }
        let text = candidate.string.trimmingCharacters(in: .whitespacesAndNewlines)
        if text.isEmpty { continue }
        let bb = observation.boundingBox
        let x = Int((bb.minX * 1000).rounded())
        let y = Int(((1 - bb.maxY) * 1000).rounded())
        let w = Int((bb.width * 1000).rounded())
        let h = Int((bb.height * 1000).rounded())
        if w <= 0 || h <= 0 { continue }
        lines.append([x, y, w, h, text])
    }
    lines.sort {
        let ay = $0[1] as! Int, by = $1[1] as! Int
        if abs(ay - by) > 8 { return ay < by }
        return ($0[0] as! Int) < ($1[0] as! Int)
    }
    let out = ((path as NSString).deletingPathExtension + ".json")
        .replacingOccurrences(of: "/pages/", with: "/ocr/")
    try? FileManager.default.createDirectory(atPath: (out as NSString).deletingLastPathComponent,
                                              withIntermediateDirectories: true)
    guard let data = try? JSONSerialization.data(withJSONObject: lines, options: []) else { return }
    try? data.write(to: URL(fileURLWithPath: out))
}

let args = Array(CommandLine.arguments.dropFirst())
for path in args {
    ocr(path)
}
print("OCR done: \(args.count) pages")
