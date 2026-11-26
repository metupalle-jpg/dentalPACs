# dentalPACs

Dental CBCT worklist and reporting, opened in [Weasis](https://weasis.org). Weasis is a desktop viewer with curved MPR, so a CBCT opens as a panoramic and cross-sections, not only as axial slices.

This is the dental counterpart of the Letsgo RadViewer report module. The worklist and the reports live here. Weasis is the image window.

## Demo

- Product page: [letsgo.health/weasis](https://letsgo.health/weasis)
- Source: this repository

## What it does

- Worklist of CBCT studies, searchable by patient, study, or report text
- Open a study in Weasis (`weasis://`), including a public demo volume
- Report module on the same study: patient, study date, study type and report time are filled in
- Multiple saved reports per study, not a single draft
- Templates you can save and bring back
- Signature image and a logo for the header
- Export to PDF
- Windows install: Weasis plus this worklist, for a PC that has no browser demo

## Windows install

1. Open [letsgo.health/weasis](https://letsgo.health/weasis)
2. Click **Download for Windows**
3. Or run `install/Install-dentalPACs.ps1` — it fetches the Weasis MSI and starts the local worklist

Weasis must be installed once. After that, **Open in Weasis** on a row launches the local app. Curved MPR is in the Weasis 2D Viewer menu: draw the arch on an axial slice.

## Limits

Weasis is not a certified implant-planning device. This module stores reports in the browser (and in a local JSON file when you run the Windows package). It does not replace a PACS archive.
