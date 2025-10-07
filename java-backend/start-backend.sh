#!/bin/bash
echo "Starting Document Analyzer Java Backend..."
cd "$(dirname "$0")"
mvn clean spring-boot:run