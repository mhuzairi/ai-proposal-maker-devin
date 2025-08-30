# AI-Powered Proposal Maker

A comprehensive SaaS application for generating intelligent proposals using AI technology, featuring mobile-responsive design and modern 3-color theme.

## 🚀 Features

- **AI-Powered Proposal Generation**: Generate intelligent proposals using advanced AI technology
- **Smart Document Upload & Analysis**: Upload and analyze RFP documents with AI-powered insights
- **Customer Intelligence Hub**: Manage customer profiles and personalize proposals
- **Visual & Financial Components**: Interactive pricing calculators and charts
- **Collaboration & Review System**: Team collaboration with comments and approvals
- **Mobile-First Responsive Design**: Optimized for all screen sizes
- **Modern 3-Color Theme**: Professional design with consistent branding

## 🛠 Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **Icons**: Lucide React
- **Charts**: Recharts library
- **State Management**: React hooks

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLAlchemy with SQLite
- **AI Integration**: OpenAI GPT-4
- **File Upload**: python-multipart
- **Environment**: python-dotenv, pydantic-settings

## 📁 Project Structure

```
ai-proposal-maker-devin/
├── ai-proposal-maker-frontend/    # React frontend application
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── lib/                   # Utilities and API client
│   │   ├── types/                 # TypeScript type definitions
│   │   └── hooks/                 # Custom React hooks
│   ├── public/                    # Static assets
│   └── package.json               # Frontend dependencies
├── ai-proposal-maker-backend/     # FastAPI backend application
│   ├── app/
│   │   ├── main.py               # FastAPI application entry point
│   │   ├── database.py           # Database models and setup
│   │   ├── schemas.py            # Pydantic schemas
│   │   └── services.py           # Business logic services
│   ├── uploads/                  # File upload directory
│   └── pyproject.toml            # Backend dependencies
└── README.md                     # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Python 3.12+
- Poetry (for Python dependency management)

### Backend Setup
```bash
cd ai-proposal-maker-backend
poetry install
poetry run fastapi dev app/main.py
```

### Frontend Setup
```bash
cd ai-proposal-maker-frontend
npm install
npm run dev
```

### Environment Variables
Create `.env` files in both frontend and backend directories with the required configuration:

**Backend (.env)**:
```
OPENAI_API_KEY=your_openai_api_key_here
```

**Frontend (.env)**:
```
VITE_API_URL=http://localhost:8000
```

## 🌐 Deployment

The application is designed for easy deployment:
- **Frontend**: Can be deployed to any static hosting service (Vercel, Netlify, etc.)
- **Backend**: Can be deployed to Fly.io, Railway, or any Python hosting service

## 📱 Mobile Responsive Design

The application features a mobile-first responsive design with:
- Touch-friendly navigation with hamburger menu
- Responsive form layouts that stack on mobile
- Optimized touch targets (44px+) for mobile usability
- Adaptive typography and spacing across screen sizes

## 🎨 Design System

**3-Color Theme**:
- **Primary Blue (#3B82F6)**: Main actions, primary buttons, key elements
- **Secondary Indigo (#6366F1)**: Secondary actions, navigation, supporting elements
- **Accent Purple (#A855F7)**: Highlights, special features, call-to-action elements

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web technologies and AI integration
- Designed for optimal user experience across all devices
- Implements best practices for accessibility and performance
