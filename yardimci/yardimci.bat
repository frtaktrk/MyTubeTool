@echo off
set "NODE=%~dp0araclar\node.exe"
if not exist "%NODE%" set "NODE=%ProgramFiles%\nodejs\node.exe"
"%NODE%" "%~dp0yardimci.js"
