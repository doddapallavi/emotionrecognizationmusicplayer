# Creates a venv, installs requirements, and verifies OpenCV camera access
param(
  [string]$PythonPath = $env:PYTHON
)

$ErrorActionPreference = 'Stop'

function Resolve-Python {
  param([string]$PathOverride)
  if ($PathOverride) { return $PathOverride }
  foreach ($name in @('python', 'py')) {
    try { $cmd = (Get-Command $name -ErrorAction Stop).Source; return $cmd } catch {}
  }
  throw 'Python executable not found. Install Python 3 and add to PATH, or pass -PythonPath.'
}

$python = Resolve-Python -PathOverride $PythonPath
Write-Host "Using Python: $python"

# Create venv
if (-not (Test-Path ".venv")) {
  & $python -m venv .venv
}

# Activate venv
$venvActivate = Join-Path ".venv" "Scripts/Activate.ps1"
. $venvActivate

# Upgrade pip and install requirements
python -m pip install --upgrade pip
if (Test-Path "requirements.txt") {
  pip install -r requirements.txt
} else {
  Write-Host "requirements.txt not found; creating a basic one"
  @(
    'opencv-python>=4.9.0.80',
    'numpy>=1.26.0',
    'tensorflow-cpu>=2.12.0',
    'keras>=2.12.0',
    'scikit-learn>=1.3.0'
  ) | Set-Content requirements.txt
  pip install -r requirements.txt
}

# Quick camera test script
$testScript = @'
import cv2
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("CAMERA_OPEN=0")
else:
    ret, frame = cap.read()
    print(f"CAMERA_OPEN=1, RET={int(ret)}")
cap.release()
'@

$testFile = "_cv_test.py"
$testScript | Set-Content $testFile
python $testFile
Remove-Item $testFile -ErrorAction SilentlyContinue

Write-Host "Python environment setup complete."
