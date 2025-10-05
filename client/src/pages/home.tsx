import { useState, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LoadingOverlay } from "@/components/ui/loading-overlay";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  Download, 
  Sparkles, 
  Rocket, 
  Shield, 
  Wand2,
  Info,
  Check,
  ExpandIcon,
  Contrast,
  Eye,
  HelpCircle,
  Settings,
  CloudUpload,
  Plus
} from "lucide-react";
import { ImageEnhancer, type ImageEnhancementResult } from "@/lib/image-enhancer";

interface ProgressState {
  progress: number;
  status: string;
}

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [enhancementResult, setEnhancementResult] = useState<ImageEnhancementResult | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [progressState, setProgressState] = useState<ProgressState>({ progress: 0, status: '' });
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback((file: File) => {
    const validation = ImageEnhancer.validateFile(file);
    if (!validation.isValid) {
      setError(validation.error || 'Invalid file');
      return;
    }

    setOriginalFile(file);
    const imageUrl = URL.createObjectURL(file);
    setOriginalImage(imageUrl);
    setShowComparison(true);
    setEnhancementResult(null);
    setError(null);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleEnhance = useCallback(async () => {
    if (!originalFile) return;

    setIsEnhancing(true);
    setError(null);
    setProgressState({ progress: 0, status: 'Starting enhancement...' });

    try {
      const result = await ImageEnhancer.enhanceImage(
        originalFile,
        (progress, status) => {
          setProgressState({ progress, status });
        }
      );

      setEnhancementResult(result);
      toast({
        title: "Enhancement Complete!",
        description: "Your image has been successfully enhanced with 2x upscaling.",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Enhancement failed';
      setError(errorMessage);
      toast({
        title: "Enhancement Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsEnhancing(false);
    }
  }, [originalFile, toast]);

  const handleDownload = useCallback(async () => {
    if (!enhancementResult) return;

    try {
      const filename = originalFile?.name.replace(/\.[^/.]+$/, '') + '-enhanced.png' || 'enhanced-image.png';
      await ImageEnhancer.downloadImage(enhancementResult.enhancedImageUrl, filename);
      toast({
        title: "Download Started",
        description: "Your enhanced image is being downloaded.",
      });
    } catch (err) {
      toast({
        title: "Download Failed",
        description: "Failed to download the enhanced image.",
        variant: "destructive",
      });
    }
  }, [enhancementResult, originalFile, toast]);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleErrorClose = useCallback(() => {
    setError(null);
  }, []);

  const handleErrorRetry = useCallback(() => {
    setError(null);
    handleEnhance();
  }, [handleEnhance]);

  return (
    <div className="min-h-screen bg-neutral">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Wand2 className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">AI Image Enhancer</h1>
                <p className="text-xs text-muted-foreground">Powered by DeepSeek AI</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <HelpCircle className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <section className="mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">Enhance Your Images with AI</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Upload any image and watch DeepSeek AI enhance it with professional-grade 2x upscaling, 
              noise reduction, and intelligent color enhancement. Real AI processing for superior results.
            </p>
          </div>

          {/* Upload Zone */}
          <div 
            className="relative border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer bg-white"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleUploadClick}
          >
            <div className="space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <CloudUpload className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Drop your image here</h3>
                <p className="text-muted-foreground mb-4">or click to browse files</p>
                <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                  <span>Supports: JPG, PNG, WEBP</span>
                  <span>•</span>
                  <span>Max size: 10MB</span>
                </div>
              </div>
              <Button className="bg-primary text-white hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                Choose File
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileInput}
            />
          </div>
        </section>

        {/* Image Comparison Section */}
        {showComparison && (
          <section className="mb-8">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-foreground">Image Enhancement</h3>
                  <div className="flex items-center space-x-4">
                    <Button 
                      onClick={handleEnhance}
                      disabled={isEnhancing}
                      className="bg-primary text-white hover:bg-primary/90"
                    >
                      <Wand2 className="h-4 w-4 mr-2" />
                      {isEnhancing ? 'Enhancing...' : 'AI Enhance Image'}
                    </Button>
                    {enhancementResult && (
                      <Button 
                        onClick={handleDownload}
                        className="bg-accent text-white hover:bg-accent/90"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Enhanced
                      </Button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {isEnhancing && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Enhancing image...</span>
                      <span className="text-sm text-muted-foreground">{progressState.progress}%</span>
                    </div>
                    <Progress value={progressState.progress} className="w-full" />
                    <div className="mt-2 text-xs text-muted-foreground text-center">
                      {progressState.status}
                    </div>
                  </div>
                )}

                {/* Image Comparison Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Original Image Panel */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-foreground">Original</h4>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Info className="h-4 w-4" />
                        <span>
                          {enhancementResult ? 
                            `${enhancementResult.originalDimensions.width} × ${enhancementResult.originalDimensions.height}` :
                            'Loading...'
                          }
                        </span>
                      </div>
                    </div>
                    <div className="border border-border rounded-lg overflow-hidden bg-muted">
                      {originalImage && (
                        <img 
                          src={originalImage} 
                          alt="Original uploaded image" 
                          className="w-full h-auto max-h-96 object-contain"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Size: {enhancementResult?.originalSize || 'Calculating...'}</span>
                      <span>Quality: <span className="text-amber-600">Standard</span></span>
                    </div>
                  </div>

                  {/* Enhanced Image Panel */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-foreground">Enhanced</h4>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Sparkles className="h-4 w-4 text-accent" />
                        <span>
                          {enhancementResult ? 
                            `${enhancementResult.enhancedDimensions.width} × ${enhancementResult.enhancedDimensions.height}` :
                            'Not enhanced yet'
                          }
                        </span>
                      </div>
                    </div>
                    <div className="border border-border rounded-lg overflow-hidden bg-muted relative">
                      {enhancementResult ? (
                        <>
                          <img 
                            src={enhancementResult.enhancedImageUrl} 
                            alt="AI enhanced image" 
                            className="w-full h-auto max-h-96 object-contain"
                          />
                          <div className="absolute top-2 right-2 bg-accent text-white px-2 py-1 rounded text-xs font-medium">
                            <Check className="h-3 w-3 mr-1 inline" />
                            Enhanced
                          </div>
                          {/* Download Button Overlay */}
                          <div className="absolute bottom-2 left-2 right-2">
                            <Button 
                              onClick={handleDownload}
                              className="w-full bg-primary text-white hover:bg-primary/90 shadow-lg"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download High Quality Image
                            </Button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-96 flex items-center justify-center text-muted-foreground">
                          Click "Enhance Image" to see the result
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Size: {enhancementResult?.enhancedSize || 'Not enhanced yet'}</span>
                      <span>Quality: <span className="text-accent">Professional</span></span>
                    </div>
                  </div>
                </div>

                {/* Enhancement Details */}
                {enhancementResult && (
                  <div className="mt-6 bg-muted rounded-lg p-4">
                    <h5 className="font-semibold text-foreground mb-3">DeepSeek AI Enhancement Applied</h5>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="flex items-center space-x-2">
                        <ExpandIcon className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">2x AI Upscaling</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Contrast className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">Noise Reduction</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Eye className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">Color Enhancement</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">AI Sharpening</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Features Section */}
        <section className="mt-12">
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold text-foreground mb-2">Why Choose Our AI Enhancer?</h3>
            <p className="text-muted-foreground">Professional-grade enhancement without the need for complex software</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="shadow-sm border border-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Rocket className="h-6 w-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Lightning Fast</h4>
                <p className="text-muted-foreground text-sm">Process images in seconds with our optimized client-side algorithms</p>
              </CardContent>
            </Card>
            <Card className="shadow-sm border border-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">AI Powered</h4>
                <p className="text-muted-foreground text-sm">Real DeepSeek AI models provide professional-grade enhancement quality</p>
              </CardContent>
            </Card>
            <Card className="shadow-sm border border-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Wand2 className="h-6 w-6 text-secondary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">AI-Powered</h4>
                <p className="text-muted-foreground text-sm">Advanced algorithms deliver professional-quality results automatically</p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Wand2 className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold text-foreground">AI Image Enhancer</span>
            </div>
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <span>© 2024 AI Image Enhancer</span>
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
              <a href="#" className="hover:text-primary transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Error Boundary */}
      <ErrorBoundary
        isVisible={!!error}
        message={error || ''}
        onClose={handleErrorClose}
        onRetry={handleErrorRetry}
      />

      {/* Loading Overlay */}
      <LoadingOverlay isVisible={isEnhancing} />
    </div>
  );
}
