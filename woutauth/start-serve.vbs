Set objShell = CreateObject("WScript.Shell")
objShell.Run "powershell -ExecutionPolicy Bypass -File ""D:\xtown-project\xtown\IOT\Iot\iot-frontend\start-serve.ps1""", 0
Set objShell = Nothing
