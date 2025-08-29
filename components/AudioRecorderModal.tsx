
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AudioRecorderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRecordingComplete: (audioFile: File) => void;
}

type RecordingStatus = 'inactive' | 'recording' | 'paused' | 'finished';

const AudioRecorderModal: React.FC<AudioRecorderModalProps> = ({ isOpen, onClose, onRecordingComplete }) => {
    const [status, setStatus] = useState<RecordingStatus>('inactive');
    const [permissionError, setPermissionError] = useState<string | null>(null);
    
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    
    // For waveform visualization
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number>(0);

    const cleanup = useCallback(() => {
        // Stop animation frame
        cancelAnimationFrame(animationFrameRef.current);

        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
            const context = canvas.getContext('2d');
            context?.clearRect(0, 0, canvas.width, canvas.height);
        }

        // Stop media stream tracks
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        
        // Close audio context
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }

        mediaRecorderRef.current = null;
        analyserRef.current = null;
        audioChunksRef.current = [];
    }, []);

    const setupAudio = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            // Setup for waveform
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioContext;
            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 2048;
            source.connect(analyser);
            analyserRef.current = analyser;

            // Setup for recording
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            
            mediaRecorder.ondataavailable = event => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };
            
            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const audioFile = new File([audioBlob], `recording-${Date.now()}.wav`, { type: 'audio/wav' });
                onRecordingComplete(audioFile);
                cleanup();
            };

            setPermissionError(null);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            setPermissionError("Microphone access was denied. Please enable it in your browser settings and try again.");
            cleanup();
        }
    };
    
    useEffect(() => {
        if (isOpen) {
            setupAudio();
        } else {
            cleanup();
        }
        return cleanup;
    }, [isOpen, cleanup]);


    const drawWaveform = useCallback(() => {
        const analyser = analyserRef.current;
        const canvas = canvasRef.current;
        if (!analyser || !canvas) return;

        const canvasCtx = canvas.getContext('2d');
        if (!canvasCtx) return;
        
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            animationFrameRef.current = requestAnimationFrame(draw);
            analyser.getByteTimeDomainData(dataArray);

            canvasCtx.fillStyle = 'rgb(241, 245, 249)'; // bg-slate-100
            canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
            canvasCtx.lineWidth = 2;
            canvasCtx.strokeStyle = 'rgb(59, 130, 246)'; // text-blue-500

            canvasCtx.beginPath();
            const sliceWidth = canvas.width * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * canvas.height / 2;
                if (i === 0) {
                    canvasCtx.moveTo(x, y);
                } else {
                    canvasCtx.lineTo(x, y);
                }
                x += sliceWidth;
            }
            canvasCtx.lineTo(canvas.width, canvas.height / 2);
            canvasCtx.stroke();
        };
        draw();
    }, []);

    const startRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
            mediaRecorderRef.current.start();
            setStatus('recording');
            drawWaveform();
        }
    };

    const pauseRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.pause();
            setStatus('paused');
            cancelAnimationFrame(animationFrameRef.current);
        }
    };
    
    const resumeRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
            mediaRecorderRef.current.resume();
            setStatus('recording');
            drawWaveform();
        }
    };
    
    const stopRecording = () => {
        if (mediaRecorderRef.current && (mediaRecorderRef.current.state === 'recording' || mediaRecorderRef.current.state === 'paused')) {
            mediaRecorderRef.current.stop(); // This will trigger onstop event
            setStatus('finished');
        }
    };

    if (!isOpen) return null;

    const renderControls = () => {
        switch (status) {
            case 'recording':
                return (
                     <div className="flex items-center justify-center gap-4">
                        <button type="button" onClick={pauseRecording} className="px-6 py-3 text-sm font-medium text-slate-700 bg-slate-200 rounded-lg hover:bg-slate-300">
                           <i className="fa-solid fa-pause mr-2"></i> Pause
                        </button>
                        <button type="button" onClick={stopRecording} className="px-6 py-3 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">
                           <i className="fa-solid fa-stop mr-2"></i> Finish & Transcribe
                        </button>
                    </div>
                );
            case 'paused':
                 return (
                     <div className="flex items-center justify-center gap-4">
                        <button type="button" onClick={resumeRecording} className="px-6 py-3 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
                           <i className="fa-solid fa-play mr-2"></i> Resume
                        </button>
                        <button type="button" onClick={stopRecording} className="px-6 py-3 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">
                           <i className="fa-solid fa-stop mr-2"></i> Finish & Transcribe
                        </button>
                    </div>
                );
            case 'finished':
                return (
                    <div className="text-center">
                        <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-500"></i>
                        <p className="mt-2 font-medium text-slate-700">Processing audio...</p>
                    </div>
                );
            case 'inactive':
            default:
                return (
                    <button type="button" onClick={startRecording} className="px-8 py-4 text-lg font-bold text-white bg-blue-600 rounded-full hover:bg-blue-700 shadow-lg">
                        <i className="fa-solid fa-microphone mr-3"></i> Start Recording
                    </button>
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl relative">
                <div className="p-8">
                     <button type="button" onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 disabled:opacity-50" disabled={status === 'finished'}>
                        <i className="fa-solid fa-times text-xl"></i>
                    </button>
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-2 text-slate-800">Record Meeting Audio</h2>
                        <p className="text-slate-500 mb-6">Capture audio directly from your microphone.</p>
                    </div>

                    {permissionError ? (
                        <div className="my-8 p-4 bg-red-50 border border-red-200 rounded-md text-center text-red-700">
                            <p className="font-semibold">Microphone Access Denied</p>
                            <p className="text-sm">{permissionError}</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-slate-100 rounded-lg h-32 w-full">
                                <canvas ref={canvasRef} width="600" height="128" className="w-full h-full"></canvas>
                            </div>
                            <div className="flex items-center justify-center h-16">
                                {renderControls()}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AudioRecorderModal;
