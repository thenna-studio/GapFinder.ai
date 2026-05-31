Copy-Item -Path "C:\Users\Thennarasu\Videos\Screen Recordings\Screen Recording 2026-05-31 011334.mp4" -Destination ".\public\app_working_demo.mp4" -Force
Copy-Item -Path "C:\Users\Thennarasu\OneDrive\画像\Screenshots\Screenshot 2026-05-30 120902.png" -Destination ".\public\n8n_workflow_screenshot.png" -Force
Remove-Item -Path ".\public\app_working_demo.webp" -ErrorAction SilentlyContinue
