# Music Player with Emotion Recognition - Setup Guide

## 🚨 IMPORTANT: Python Version Issue

**You are currently using Python 3.13.0, which is NOT compatible with TensorFlow.**

### Solution Options:

#### Option 1: Install Python 3.10 (Recommended)
1. Download Python 3.10 from [python.org](https://www.python.org/downloads/)
2. Install it alongside your current Python
3. Create a virtual environment with Python 3.10:
   ```bash
   # Create virtual environment
   python3.10 -m venv emotion_env
   
   # Activate on Windows
   emotion_env\Scripts\activate
   
   # Install dependencies
   pip install tensorflow==2.10.0 opencv-python numpy
   ```

#### Option 2: Use Conda/Miniconda
1. Install Miniconda from [conda.io](https://docs.conda.io/en/latest/miniconda.html)
2. Create environment:
   ```bash
   conda create -n emotion_env python=3.10
   conda activate emotion_env
   pip install tensorflow==2.10.0 opencv-python numpy
   ```

#### Option 3: Use Docker
1. Install Docker Desktop
2. Use TensorFlow Docker image

## ✅ Current Status

- ✅ OpenCV: Working
- ✅ Webcam: Working  
- ✅ Face Detection: Working
- ❌ TensorFlow: Not compatible with Python 3.13

## 📁 Required Folder Structure

Create these folders in your project directory:

```
Music_player_with_Emotions_recognition/
├── images/
│   ├── Happy/          # Put 300+ happy face images here
│   ├── Sad/            # Put 300+ sad face images here
│   ├── Angry/          # Put 300+ angry face images here
│   └── Fear/           # Put 300+ fear face images here
├── songs/
│   ├── Happy/          # Put happy songs here
│   ├── Sad/            # Put sad songs here
│   ├── Angry/          # Put angry songs here
│   └── Fear/           # Put fear songs here
```

## 🔧 Setup Steps (After fixing Python version)

### Step 1: Install Dependencies
```bash
pip install tensorflow==2.10.0 opencv-python numpy
```

### Step 2: Prepare Image Dataset
1. **Download emotion images** from Google or create your own
2. **Copy `Face_crop.py` and `haarcascade_frontalface_alt.xml`** to each emotion folder
3. **Run face cropping** in each folder:
   ```bash
   cd images/Happy
   python Face_crop.py
   # Repeat for Sad, Angry, Fear folders
   ```

### Step 3: Train the Model
```bash
python retrain.py --output_graph=retrained_graph.pb --output_labels=retrained_labels.txt --architecture=MobileNet_1.0_224 --image_dir=images
```
**Training time**: 20-25 minutes

### Step 4: Update File Paths
Edit `music_player_webcam.py` and update these paths:
- Line 47: Media player path
- Lines 52, 58, 64, 70: Songs folder paths

### Step 5: Run the Application
```bash
python music_player_webcam.py
```

## 🧪 Testing

You can test the basic functionality with:
```bash
python test_webcam.py
```

## 📝 Notes

- **Image Quality**: Use high-quality, clear face images for better accuracy
- **Processing Power**: Requires good CPU/GPU (8GB RAM recommended)
- **Accuracy**: Don't expect human-level emotion recognition
- **Image Count**: Use at least 300 images per emotion for good results

## 🆘 Troubleshooting

### Common Issues:
1. **TensorFlow not found**: Use Python 3.10 or 3.11
2. **Webcam not working**: Check camera permissions
3. **Face detection poor**: Ensure good lighting and clear faces
4. **Training fails**: Check image folder structure and file formats

### Getting Help:
- Check the [original repository](https://github.com/Spidy20/Music_player_with_Emotions_recognition)
- Watch the [tutorial video](https://www.youtube.com/playlist?list=PLsT53VV2LIIFWgFtLCME6cXT6pUlouN8K) 