# Ortho Implant Image Database

A modern React application for viewing orthopedic implant instrument images organized by procedures.

## Features

- **Procedure Selection**: Browse and search orthopedic procedures
- **Image Gallery**: View instrument images in a beautiful grid layout
- **Image Viewer**: Click on any image to view it in full-screen modal
- **Items Display**: View items and fixed items associated with each procedure
- **Read-Only Data**: All data comes from Google Sheets - no frontend editing

## Tech Stack

- **Vite**: Fast build tool and dev server
- **React 18**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **shadcn/ui**: UI components
- **Fuse.js**: Fuzzy search
- **PapaParse**: CSV parsing

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── ortho/          # Ortho-specific components
│   │   ├── OrthoApp.tsx              # Main app component
│   │   ├── ProcedureSelector.tsx     # Procedure selection/search
│   │   ├── ProcedureImageGallery.tsx # Image gallery display
│   │   └── InstrumentImageModal.tsx   # Full-screen image viewer
│   └── ui/             # shadcn/ui components
├── hooks/
│   └── useProcedures.ts # Data fetching and parsing
├── types/
│   └── procedure.ts     # TypeScript types
└── App.tsx
```

## Google Sheets Format

The application reads data from a Google Sheets CSV export with the following columns:

1. **Name**: Procedure name
2. **Items**: Pipe-separated list of items (read-only)
3. **Fixed Items**: Pipe-separated list of fixed items
4. **Fixed Qty**: Pipe-separated quantities for fixed items
5. **Instruments**: Pipe-separated list of instruments
6. **Type**: Procedure type/category
7. **Instrument Images**: Pipe-separated list of image URLs (one per instrument)

## Configuration

Update the Google Sheets URL in `src/hooks/useProcedures.ts`:

```typescript
const SHEETS_URL = 'YOUR_GOOGLE_SHEETS_CSV_URL';
```

## Usage

1. **Login**: Use the login screen to access the application
2. **Select Procedure**: Browse or search for a procedure
3. **View Images**: Click on a procedure to see all instrument images in a gallery
4. **View Full Image**: Click on any image to view it in full-screen modal
5. **Browse Items**: View associated items and fixed items for each procedure

## License

Private project
