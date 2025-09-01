from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import time
import subprocess

# 🔹 Folder to store generated files
OUTPUT_DIR = "outputs"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# 🔹 Flask app
app = Flask(__name__)
CORS(app)  # enable CORS for all routes

# ------------------------------
# Serve generated files
# ------------------------------
@app.route("/outputs/<path:filename>")
def serve_file(filename):
    return send_from_directory(OUTPUT_DIR, filename)

# ------------------------------
# Generate Image
# ------------------------------
@app.route("/generate_image", methods=["POST"])
def generate_image_api():
    data = request.get_json()
    prompt = data.get("prompt", "")
    fast = data.get("fast", False)

    if not prompt:
        return jsonify({"error": "No prompt provided"}), 400

    # 🔹 Generate image using generate_image.py
    timestamp = int(time.time())
    img_filename = f"generated_image_{timestamp}.png"
    img_path = os.path.join(OUTPUT_DIR, img_filename)

    cmd = ["python", "generate_image.py", "--prompt", prompt, "--output", img_path]
    if fast:
        cmd.append("--fast")

    try:
        subprocess.run(cmd, check=True)
    except subprocess.CalledProcessError as e:
        return jsonify({"error": f"Image generation failed: {e}"}), 500

    image_url = f"http://192.168.1.6:5000/outputs/{img_filename}"
    print(f"✅ Generated Image URL: {image_url}")

    return jsonify({"image_url": image_url})

# ------------------------------
# Generate Video
# ------------------------------
@app.route("/generate_video", methods=["POST"])
def generate_video_api():
    data = request.get_json()
    prompt = data.get("prompt", "")
    fast = data.get("fast", False)

    if not prompt:
        return jsonify({"error": "No prompt provided"}), 400

    # 🔹 First generate image for video
    timestamp = int(time.time())
    img_filename = f"generated_image_{timestamp}.png"
    img_path = os.path.join(OUTPUT_DIR, img_filename)

    cmd_img = ["python", "generate_image.py", "--prompt", prompt, "--output", img_path]
    if fast:
        cmd_img.append("--fast")
    try:
        subprocess.run(cmd_img, check=True)
    except subprocess.CalledProcessError as e:
        return jsonify({"error": f"Image generation failed: {e}"}), 500

    # 🔹 Generate video from image
    vid_filename = f"generated_video_{timestamp}.mp4"
    vid_path = os.path.join(OUTPUT_DIR, vid_filename)

    cmd_vid = ["python", "generate_video.py", "--input", img_path, "--prompt", prompt, "--output", vid_path]
    if fast:
        cmd_vid.append("--fast")
    try:
        subprocess.run(cmd_vid, check=True)
    except subprocess.CalledProcessError as e:
        return jsonify({"error": f"Video generation failed: {e}"}), 500

    video_url = f"http://192.168.1.6:5000/outputs/{vid_filename}"
    print(f"✅ Generated Video URL: {video_url}")

    return jsonify({"video_url": video_url})

# ------------------------------
# Run Flask
# ------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
