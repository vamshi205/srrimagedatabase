# Ortho DC Creator - New Project

A modern React application for creating delivery challans (DC) for orthopedic implants and procedures.

## Features

- **Procedure Management**: Select and manage orthopedic procedures
- **Item Selection**: Choose items with customizable sizes and quantities
- **Fixed Items**: Pre-defined items with editable quantities
- **Instruments**: Manage instruments with image support
- **Summary Panel**: View comprehensive summary of selected items
- **PDF Export**: Generate and save PDF documents
- **Print Preview**: Preview before printing

## Tech Stack

- **Vite**: Fast build tool and dev server
- **React 18**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **shadcn/ui**: UI components
- **Fuse.js**: Fuzzy search
- **PapaParse**: CSV parsing
- **html2pdf.js**: PDF generation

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
│   │   ├── OrthoApp.tsx
│   │   ├── ProcedureCard.tsx
│   │   ├── ProcedureSelector.tsx
│   │   ├── SummaryPanel.tsx
│   │   └── ...
│   └── ui/             # shadcn/ui components
├── hooks/
│   └── useProcedures.ts
├── types/
│   └── procedure.ts
└── App.tsx
```

## Configuration

Update the Google Sheets URL in `src/hooks/useProcedures.ts`:

```typescript
const SHEETS_URL = 'YOUR_GOOGLE_SHEETS_CSV_URL';
```

## License

Private project
