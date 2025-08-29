
import React from 'react';
import { User } from '../types';

interface UserAvatarProps {
    user: User;
    large?: boolean;
    notificationCount?: number;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ user, large = false, notificationCount = 0 }) => {
    const getInitials = (firstName: string, lastName: string) => {
        const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : '';
        const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
        return `${firstInitial}${lastInitial}`;
    };
    
    const sizeClass = large ? 'w-24 h-24' : 'w-10 h-10';
    const textSizeClass = large ? 'text-3xl' : 'text-sm';
    const notificationDotSize = large ? 'h-6 w-6' : 'h-3.5 w-3.5';

    return (
        <div className={`relative shrink-0 ${sizeClass}`}>
            {user.avatarUrl ? (
                <img 
                    src={user.avatarUrl} 
                    alt={`${user.firstName} ${user.lastName}'s avatar`}
                    className={`w-full h-full rounded-full object-cover bg-slate-200`}
                />
            ) : (
                <div className={`w-full h-full rounded-full flex items-center justify-center ${user.avatarColor || 'bg-slate-500'}`}>
                    <span className={`text-white font-bold ${textSizeClass}`}>
                        {getInitials(user.firstName, user.lastName)}
                    </span>
                </div>
            )}
            {notificationCount > 0 && (
                 <span className={`absolute bottom-0 right-0 block ${notificationDotSize} rounded-full bg-red-500 ring-2 ring-white`} title={`${notificationCount} pending approvals`}></span>
            )}
        </div>
    );
};

export default UserAvatar;