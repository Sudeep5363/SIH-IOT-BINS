# IoT Bins - Model Training Script
# Run this script to train and deploy your custom model

$TrainingDir = "c:\Users\SIH\Desktop\IOT_BINS\iot-bins\training"
$DatasetDir = "c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets"
$ProjectRoot = "c:\Users\SIH\Desktop\IOT_BINS\iot-bins"

Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🚀 IoT BINS - CUSTOM MODEL TRAINING PIPELINE" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Check Python
Write-Host "✓ Checking Python installation..." -ForegroundColor Green
python --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Python not found! Please install Python 3.8+" -ForegroundColor Red
    exit 1
}

# Change to training directory
Set-Location $TrainingDir
Write-Host "✓ Working directory: $TrainingDir" -ForegroundColor Green
Write-Host ""

# Create virtual environment if it doesn't exist
if (-not (Test-Path "venv")) {
    Write-Host "📦 Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
}

# Activate virtual environment
Write-Host "🔌 Activating virtual environment..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1

# Install requirements
Write-Host "📥 Installing dependencies..." -ForegroundColor Yellow
pip install -q -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Verify dataset
Write-Host "📊 Verifying dataset..." -ForegroundColor Yellow
$categories = @('cloths', 'coconuts', 'flowers', 'fruits', 'plastic')
foreach ($category in $categories) {
    $path = Join-Path $DatasetDir $category
    if (Test-Path $path) {
        $images = @(Get-ChildItem -Path $path -Recurse -Include @('*.jpg', '*.jpeg', '*.png', '*.gif', '*.bmp'))
        Write-Host "  ✓ $category : $(($images).Count) images found" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  $category : NOT FOUND" -ForegroundColor Yellow
    }
}
Write-Host ""

# Train model
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🎓 STARTING MODEL TRAINING..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  This may take 30-60 minutes depending on your hardware" -ForegroundColor Yellow
Write-Host ""

python train_model.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Training failed" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Convert to web format
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🔄 CONVERTING MODEL TO WEB FORMAT..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

python convert_to_web.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Conversion failed" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Summary
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  ✅ TRAINING AND CONVERSION COMPLETE!" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "📂 Output Files:" -ForegroundColor Cyan
Write-Host "   • Trained Models: $ProjectRoot\trained_models\" -ForegroundColor White
Write-Host "   • Web Models: $ProjectRoot\public\models\waste_classifier_v1\" -ForegroundColor White
Write-Host "   • TypeScript Loader: $ProjectRoot\utils\customModelLoader.ts" -ForegroundColor White
Write-Host ""
Write-Host "🔗 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Check integration guide: $TrainingDir\INTEGRATION_GUIDE.md" -ForegroundColor White
Write-Host "   2. Update hybridDetection.ts to use custom model" -ForegroundColor White
Write-Host "   3. Restart your development server" -ForegroundColor White
Write-Host ""
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Green
