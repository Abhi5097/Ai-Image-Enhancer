# AI Image Enhancer

A React-based web application that enhances images using advanced client-side algorithms. Features 2x upscaling, noise reduction, color enhancement, and sharpening - all processed locally in your browser for complete privacy.

## Features

- **2x Image Upscaling** - High-quality resolution enhancement
- **Noise Reduction** - Bilateral filtering removes noise while preserving edges
- **Sharpening** - Unsharp masking enhances image details
- **Color Enhancement** - Improves saturation and vibrance
- **Adaptive Contrast** - Intelligent contrast adjustment
- **Real-time Progress** - Live updates during processing
- **Privacy-First** - All processing happens in your browser
- **Drag & Drop Interface** - Easy file upload
- **Side-by-side Comparison** - Before/after image view
- **Download Results** - Save enhanced images

## Technologies Used

- **Frontend**: React 18, TypeScript, HTML5 Canvas, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Build Tool**: Vite
- **UI Components**: Shadcn/ui, Radix UI
- **Image Processing**: Canvas API, Custom algorithms

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Open in Browser
Navigate to `http://localhost:5000`

## Usage

1. **Upload Image**: Drag and drop or click to select an image file
2. **Enhance**: Click "Enhance Image" to start processing
3. **Compare**: View original vs enhanced side-by-side
4. **Download**: Save the enhanced image to your device

## Supported Formats

- **Input**: JPG, PNG, WebP (max 10MB)
- **Output**: High-quality PNG

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── lib/           # Core enhancement logic
│   │   ├── pages/         # App pages
│   │   └── App.tsx        # Main app component
├── server/                # Express backend
│   ├── index.ts           # Server entry point
│   └── routes.ts          # API routes
├── package.json           # Dependencies
└── README.md             # This file
```

## How It Works

The application uses advanced image processing algorithms implemented with HTML5 Canvas:

1. **Bilateral Filtering** - Removes noise while preserving edges
2. **Unsharp Masking** - Enhances sharpness and detail
3. **Color Enhancement** - Improves saturation using HSV color space
4. **Adaptive Contrast** - Adjusts contrast based on local luminance
5. **High-Quality Upscaling** - 2x resolution increase with smooth interpolation

## Privacy & Security

- **No External APIs** - All processing happens locally
- **No Data Collection** - Images never leave your device
- **Client-side Only** - No server-side image processing
- **Complete Privacy** - Your images stay on your computer

## Development

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## Browser Compatibility

- Chrome, Firefox, Safari, Edge
- Modern browsers with Canvas API support
- Mobile browsers supported

## License

This project is for educational and demonstration purposes.