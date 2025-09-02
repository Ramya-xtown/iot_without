# Check and navigate to project directory
if (Test-Path "D:\xtown-project\xtown\IOT\Iot\iot-frontend") {
    Set-Location "D:\xtown-project\xtown\IOT\Iot\iot-frontend"
} else {
    Write-Error "Project directory not found."
    exit 1
}

# Start the React app and log output
& npx serve -s dist -l 5001 > logs-react.txt 2>&1

    