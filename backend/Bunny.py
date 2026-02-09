import os
from dotenv import load_dotenv

load_dotenv()

# Bunny Storage Configuration
BUNNY_STORAGE_ZONE = os.getenv("BUNNY_STORAGE_ZONE")
BUNNY_STORAGE_UPLOAD_URL = f"https://storage.bunnycdn.com/{BUNNY_STORAGE_ZONE}"
BUNNY_STORAGE_PUBLIC_URL = f"https://{BUNNY_STORAGE_ZONE}.b-cdn.net"
BUNNY_STORAGE_API_KEY = os.getenv("BUNNY_STORAGE_API_KEY")

# Bunny Stream Configuration
BUNNY_STREAM_LIBRARY_ID = os.getenv("BUNNY_STREAM_LIBRARY_ID")
BUNNY_STREAM_API_KEY = os.getenv("BUNNY_STREAM_API_KEY")
BUNNY_STREAM_API_URL = f"https://video.bunnycdn.com/library/{BUNNY_STREAM_LIBRARY_ID}/videos"
