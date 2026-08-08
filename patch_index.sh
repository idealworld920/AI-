#!/bin/bash
sed -i 's/return true; \/\/ suppress generic cross-origin script error/document.body.innerHTML += "<div style=\\\"position:fixed;top:0;left:0;z-index:9999;background:red;color:white;padding:10px;\\\">ERROR: " + msg + " " + url + " " + lineNo + "<\/div>"; return false;/g' index.html
