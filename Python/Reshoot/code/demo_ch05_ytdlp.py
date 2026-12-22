#!/usr/bin/env python3
"""
Ch 05 (5-6-1) 套件應用現代版：使用 yt-dlp 查詢與下載影片（取代舊版 pytube）
安裝方式：
    pip install -U yt-dlp
注意：請於本機終端機或 Google Colab 執行，並遵守平台條款與著作權規範。
"""
import yt_dlp


def inspect_video(url: str) -> dict:
    """只抓取影片基本資訊（不實際下載檔案），回傳資訊字典。"""
    ydl_opts = {"quiet": True, "no_warnings": True}
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)
        summary = {
            "title": info.get("title", "未知標題"),
            "uploader": info.get("uploader", "未知頻道"),
            "duration": info.get("duration", 0),
            "view_count": info.get("view_count", 0),
        }
        print(f"🎬 標題：{summary['title']}")
        print(f"👤 頻道：{summary['uploader']}")
        print(f"⏱️ 片長：{summary['duration']} 秒")
        print(f"👀 觀看：{summary['view_count']:,} 次")
        return summary


def download_video(url: str, output_dir: str = "downloads") -> None:
    """將影片下載至指定資料夾，並以 try/except 處理網路或網址異常。"""
    ydl_opts = {
        "format": "best[ext=mp4]/best",
        "outtmpl": f"{output_dir}/%(title)s.%(ext)s",
    }
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
        print(f"✅ 影片已下載完成，請查看 {output_dir}/ 資料夾！")
    except yt_dlp.utils.DownloadError as err:
        print(f"⚠️ 下載失敗，請檢查網址是否正確或更新 yt-dlp：{err}")


if __name__ == "__main__":
    # 以本課程自己的 1-1-1 教學影片作為合法示範
    sample_url = "https://www.youtube.com/watch?v=cJnxcxDT6PM"
    print("=== Step 1：查詢影片資訊 ===")
    inspect_video(sample_url)

    # 若要實際測試下載，取消下方註解即可
    # print("\n=== Step 2：下載影片 ===")
    # download_video(sample_url)
