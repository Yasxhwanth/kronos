interface UserAvatarProps {
  size?: number;
  name?: string;
  className?: string;
}

export function UserAvatar({ size = 32, name = "User", className = "" }: UserAvatarProps) {
  // Generate a consistent hue based on the name
  const getHueFromName = (name: string): number => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % 360;
  };

  const hue = getHueFromName(name);
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-medium ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, hsl(${hue}, 70%, 60%), hsl(${(hue + 60) % 360}, 70%, 50%))`,
        fontSize: size * 0.4
      }}
    >
      {initials}
    </div>
  );
}