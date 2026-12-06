"""Insert rendered Chapter 3 diagrams into the report figure frames."""
from __future__ import annotations

import re
import shutil
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
DOC = ROOT.parent / "170124592_LeTranTheHien_BaoCao_QuanLySanBongMini.docx"
SCALE = 2
MAX_W_CM = 15.2
MAX_H_CM = 21.5
EMU_PER_CM = 360000

# Unique placeholder text -> png stem, in document order for duplicate labels.
PLACEMENTS = [
    ("Sơ đồ hoạt động 2 làn", "H3-01-quy-trinh-hien-tai"),
    ("plan/01-phan-tich mục 7", "H3-02-usecase-tong-quat"),
    ("[Chèn hình: PlantUML]", "H3-03-usecase-khach-hang"),
    ("[Chèn hình: PlantUML]", "H3-04-usecase-nhan-vien"),
    ("[Chèn hình: PlantUML]", "H3-05-usecase-quan-tri"),
    ("stateDiagram", "H3-07-trang-thai-don"),
    ("sequenceDiagram (plan/02-thiet-ke mục 4.2)", "H3-08-tuan-tu-dang-nhap"),
    ("Mermaid (plan/02-thiet-ke mục 4.3)", "H3-09-tuan-tu-dat-san"),
    ("Mermaid (plan/02-thiet-ke mục 4.4)", "H3-10-tuan-tu-xac-nhan"),
    ("Mermaid (plan/02-thiet-ke mục 4.5)", "H3-11-tuan-tu-thanh-toan"),
    ("flowchart (plan/02-thiet-ke mục 4.6)", "H3-12-hoat-dong-huy-don"),
    ("TuHuyDonQuaHanService", "H3-13-hoat-dong-tu-huy"),
]


def fit_emu(png: Path) -> tuple[int, int, float, float]:
    im = Image.open(png)
    width_cm = (im.width / SCALE) / 96 * 2.54
    height_cm = (im.height / SCALE) / 96 * 2.54
    scale = min(1.0, MAX_W_CM / width_cm, MAX_H_CM / height_cm)
    width_cm *= scale
    height_cm *= scale
    return int(width_cm * EMU_PER_CM), int(height_cm * EMU_PER_CM), width_cm, height_cm


def drawing(rid: str, doc_id: int, name: str, cx: int, cy: int) -> str:
    return (
        f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
        f'<wp:extent cx="{cx}" cy="{cy}"/>'
        f'<wp:effectExtent l="0" t="0" r="0" b="0"/>'
        f'<wp:docPr id="{doc_id}" name="{name}"/>'
        f'<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
        f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        f'<pic:pic><pic:nvPicPr><pic:cNvPr id="{doc_id}" name="{name}"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
        f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'
        f"</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>"
    )


def replace_once(xml: str, needle: str, run_xml: str) -> str:
    idx = xml.find(needle)
    if idx < 0:
        raise SystemExit(f"Không thấy khung hình: {needle}")
    start = xml.rfind("<w:p ", 0, idx)
    end = xml.find("</w:p>", idx) + len("</w:p>")
    para = xml[start:end]
    if para.count(needle) != 1:
        raise SystemExit(f"Đoạn không chứa đúng một chỗ chèn: {needle}")
    para = re.sub(r"<w:r\b[\s\S]*?</w:r>", "", para)
    para = para.replace("</w:p>", run_xml + "</w:p>")
    return xml[:start] + para + xml[end:]


def main() -> None:
    xml_images: list[tuple[str, bytes, str]] = []
    with zipfile.ZipFile(DOC) as src:
        xml = src.read("word/document.xml").decode("utf-8")
        rels = src.read("word/_rels/document.xml.rels").decode("utf-8")
        parts = {item.filename: src.read(item.filename) for item in src.infolist()}
        infos = {item.filename: item for item in src.infolist()}

    root_end = xml.find(">", xml.find("<w:document"))
    root = xml[xml.find("<w:document"):root_end]
    extra = ""
    if "xmlns:a=" not in root:
        extra += ' xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"'
    if "xmlns:pic=" not in root:
        extra += ' xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"'
    if extra:
        xml = xml.replace("<w:document ", "<w:document" + extra + " ", 1)

    for number, (needle, stem) in enumerate(PLACEMENTS, start=1):
        png = ROOT / f"{stem}.png"
        cx, cy, width_cm, height_cm = fit_emu(png)
        rid = f"rId{40 + number}"
        xml = replace_once(xml, needle, drawing(rid, 40 + number, stem, cx, cy))
        rels = rels.replace(
            "</Relationships>",
            f'<Relationship Id="{rid}" '
            f'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" '
            f'Target="media/{stem}.png"/></Relationships>',
        )
        xml_images.append((f"word/media/{stem}.png", png.read_bytes(), f"{width_cm:.1f} x {height_cm:.1f} cm"))
        print(f"{stem}: {width_cm:.1f} x {height_cm:.1f} cm")

    still = []
    for needle, _stem in PLACEMENTS:
        if needle == "TuHuyDonQuaHanService":
            if "[Chèn hình: Vẽ mới theo TuHuyDonQuaHanService]" in xml:
                still.append(needle)
        elif needle in xml:
            still.append(needle)
    if still:
        raise SystemExit(f"Còn khung chưa chèn: {still}")

    parts["word/document.xml"] = xml.encode("utf-8")
    parts["word/_rels/document.xml.rels"] = rels.encode("utf-8")
    for name, blob, _size in xml_images:
        parts[name] = blob

    tmp = DOC.with_suffix(".tmp.docx")
    with zipfile.ZipFile(tmp, "w", compression=zipfile.ZIP_DEFLATED) as out:
        for name, data in parts.items():
            info = infos.get(name)
            if info is None:
                info = zipfile.ZipInfo(name)
                info.compress_type = zipfile.ZIP_DEFLATED
            out.writestr(info, data)
    try:
        tmp.replace(DOC)
    except PermissionError:
        fallback = DOC.with_name(DOC.stem + "_co-hinh.docx")
        shutil.move(tmp, fallback)
        print(f"LOCKED {fallback}")
        return
    print(f"UPDATED {DOC}")


if __name__ == "__main__":
    main()
