import { Question } from './types';

interface MediaRendererProps {
    media?: Question['media'];
}

export const MediaRenderer = ({ media }: MediaRendererProps) => {
    if (!media) return null;

    return (
        <div className="mb-4 rounded-lg overflow-hidden bg-muted/50">
            {media.type === 'image' && (
                <img
                    src={media.url}
                    alt={media.alt || 'Question media'}
                    className="w-full h-auto max-h-80 object-cover"
                />
            )}
            {media.type === 'video' && (
                <video
                    className="w-full max-h-80 object-cover"
                    preload="metadata"
                    loop
                    autoPlay
                >
                    <source src={media.url} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            )}
            {media.type === 'audio' && (
                <div className="p-4">
                    <audio
                        className="w-full"
                        preload="metadata"
                        controls
                        controlsList="nodownload noremoteplayback noplaybackrate"
                    >
                        <source src={media.url} type="audio/mpeg" />
                        Your browser does not support the audio tag.
                    </audio>
                </div>
            )}
        </div>
    );
};
