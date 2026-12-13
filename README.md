# Well Connected Maths

Junior Cycle · Leaving Certificate · LCA · TY · L2LP · Individualised Learning Units

An open, student-centred Mathematics textbook authored in [PreTeXt](https://pretextbook.org/).

## Editing and building

This repository is the authoritative source. You can edit through GitHub Codespaces or clone it into VS Code on Windows.

Source files use course and strand prefixes, for example `source/jc-algebra-factorisation.ptx`. See [the source file guide](docs/SOURCE_FILES.md) for chapter locations and the filename map.

- Run `python -m pip install -r requirements.txt` to install PreTeXt.
- Run `python scripts/prepare_print_assets.py` to prepare the shared web and PDF cover and print-ready versions of the vector diagrams.
- Run `pretext build web` to generate the HTML textbook in `output/web`.
- Run `python scripts/prepare_print_assets.py`, then `python scripts/build_print_pdf.py` to generate `output/print/well-connected-maths.pdf`.
- Run `pretext view web` for a local preview.
- Run `pretext deploy --stage-only` to assemble the website in `output/stage` for review.
- GitHub Actions builds and publishes the home page, web edition and PDF when changes are pushed to `main`.

Enable GitHub Pages under **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The home page is https://ronandownes.github.io/maths-book-pretext/ . The online book remains at https://ronandownes.github.io/maths-book-pretext/mathematics-book.html, and the downloadable PDF is published under `downloads/well-connected-maths.pdf`.

The published textbook currently includes Junior Cycle Mathematics and Leaving Certificate Ordinary and Higher Level Mathematics. The intended scope also includes Foundation Level, LCA, TY, L2LP and Individualised Learning Units. These are being developed progressively; the programme list describes the scope of the project, not a claim that every programme is complete.

We are building for independent learning: notice, predict, explore, explain, practise, connect and assess.

Runestone integration will be configured as a distinct publishing target when the public HTML build is stable. Student accounts and response tracking are not yet configured.
