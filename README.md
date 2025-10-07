# Document Analyzer AI

An intelligent document analysis application that uses Google's Gemini AI to extract and analyze information from documents, receipts, IDs, and other text-based images.

## Architecture

This application consists of two main components:

### Frontend (React/TypeScript/Vite)
- Modern React application with TypeScript
- Vite for fast development and building
- Real-time document capture via camera or file upload
- Responsive design with Tailwind CSS
- Document history with persistent storage

### Backend (Java Spring Boot)
- Spring Boot 3.2.0 with Java 17
- PostgreSQL database for document storage
- RESTful API for document management
- JPA/Hibernate for database operations
- Maven for dependency management

## Features

- 📷 **Camera Capture**: Take photos of documents directly from your camera
- 📁 **File Upload**: Upload document images from your device
- 🤖 **AI Analysis**: Powered by Google Gemini AI for intelligent document processing
- 🏷️ **Document Classification**: Automatically identifies document types (invoices, receipts, IDs, etc.)
- 📊 **Field Extraction**: Extracts key information and structured data
- 💾 **Persistent Storage**: Saves analyzed documents to PostgreSQL database
- 📈 **Document History**: View and manage previously analyzed documents
- 🔍 **Search & Filter**: Find documents by type or content

## Prerequisites

### System Requirements
- **Java 17** or higher
- **Maven 3.6+** for building the backend
- **Node.js 18+** and **npm** for the frontend
- **PostgreSQL 12+** for the database

### API Keys
- **Google Gemini API Key**: Get from [Google AI Studio](https://aistudio.google.com/app/apikey)

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd document-analyzer-ai
```

### 2. Database Setup
1. Install PostgreSQL and create a database:
```sql
CREATE DATABASE document_analyzer;
```

2. Run the database schema (optional - Spring Boot will auto-create tables):
```bash
psql -U your_username -d document_analyzer -f database-setup.sql
```

### 3. Backend Setup (Java Spring Boot)

Navigate to the backend directory:
```bash
cd java-backend
```

Configure the database connection in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/document_analyzer
spring.datasource.username=your_username
spring.datasource.password=your_password
```

Build and run the backend:
```bash
mvn clean package
java -jar target/document-analyzer-backend-1.0.0.jar
```

The backend will start on **http://localhost:8080**

### 4. Frontend Setup (React/Vite)

Navigate back to the root directory:
```bash
cd ..
```

Install frontend dependencies:
```bash
npm install
```

Create environment file:
```bash
cp .env.local.example .env.local
```

Configure your environment variables in `.env.local`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
BACKEND_URL=http://localhost:8080/api
```

Start the frontend development server:
```bash
npm run dev
```

The frontend will start on **http://localhost:3000**

## Usage

1. **Open the Application**: Navigate to http://localhost:3000 in your browser

2. **Analyze Documents**: 
   - Click "Take Photo" to use your camera
   - Or click "Upload File" to select an image
   - The AI will automatically analyze and extract information

3. **View Results**: 
   - See the document type, summary, and extracted fields
   - Documents are automatically saved to the database

4. **Browse History**: 
   - Click the "History" button to view all analyzed documents
   - Click on any document to view its full analysis again
   - Delete documents you no longer need

## API Endpoints

The Java backend provides the following REST API endpoints:

- `GET /api/documents` - Get all documents
- `GET /api/documents/{id}` - Get specific document
- `POST /api/documents` - Save new document analysis
- `PUT /api/documents/{id}` - Update document
- `DELETE /api/documents/{id}` - Delete document
- `GET /api/documents/stats` - Get document statistics

## Project Structure

```
document-analyzer-ai/
├── README.md
├── package.json                 # Frontend dependencies
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── index.html                  # Main HTML file
├── index.tsx                   # Frontend entry point
├── App.tsx                     # Main React component
├── components/                 # React components
│   ├── DocumentHistory.tsx
│   ├── Spinner.tsx
│   └── icons.tsx
├── services/                   # Frontend services
│   ├── geminiService.ts        # Google Gemini AI integration
│   └── apiService.ts           # Backend API calls
├── java-backend/               # Java Spring Boot backend
│   ├── pom.xml                 # Maven dependencies
│   ├── src/main/java/com/documentanalyzer/
│   │   ├── DocumentAnalyzerApplication.java
│   │   ├── controller/         # REST controllers
│   │   ├── service/            # Business logic
│   │   ├── model/              # JPA entities
│   │   └── repository/         # Data access layer
│   └── src/main/resources/
│       └── application.properties
└── database-setup.sql          # Database schema
```

## Development

### Frontend Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend Development
```bash
cd java-backend
mvn clean package    # Build the application
mvn spring-boot:run  # Run in development mode
```

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check database credentials in `application.properties`
   - Ensure the database exists

2. **API Key Issues**
   - Verify your Gemini API key is correct
   - Check the `.env.local` file is properly configured
   - Ensure the API key has necessary permissions

3. **Port Conflicts**
   - Frontend (port 3000) and backend (port 8080) must be available
   - Kill any processes using these ports if needed

4. **Maven Build Issues**
   - Ensure Java 17+ is installed
   - Verify Maven is properly installed
   - Check internet connection for dependency downloads

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

[Add your license information here]

## Support

For issues and questions, please open an issue on the GitHub repository.