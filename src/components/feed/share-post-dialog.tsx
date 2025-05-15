
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Post, User } from '@/types';
import { mockUsers } from '@/lib/mock-data'; // mockChats removed
import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send } from 'lucide-react';

interface SharePostDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  post: Post;
  currentUser: User | null;
  onShare: (selectedFriendIds: string[], message: string) => void;
}

export function SharePostDialog({ isOpen, onOpenChange, post, currentUser, onShare }: SharePostDialogProps) {
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [connectedFriends, setConnectedFriends] = useState<User[]>([]);

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  useEffect(() => {
    if (!currentUser || !isOpen) {
      setConnectedFriends([]);
      setSelectedFriends([]);
      setMessage('');
      return;
    }

    // Placeholder: Since mockChats is removed, we'll simulate an empty friends list.
    // In a real app, this would fetch connections from Firestore.
    const friendIds = new Set<string>();
    // mockChats.forEach(chat => { // This logic is removed
    //   if (chat.participantIds.includes(currentUser.id)) {
    //     chat.participantIds.forEach(pId => {
    //       if (pId !== currentUser.id) {
    //         friendIds.add(pId);
    //       }
    //     });
    //   }
    // });
    
    const friendsDetails = mockUsers.filter(user => friendIds.has(user.id));
    setConnectedFriends(friendsDetails); // This will be an empty array for now
  }, [currentUser, isOpen]);

  const handleToggleFriend = (friendId: string) => {
    setSelectedFriends(prev =>
      prev.includes(friendId) ? prev.filter(id => id !== friendId) : [...prev, friendId]
    );
  };

  const handleSubmit = () => {
    onShare(selectedFriends, message);
    onOpenChange(false);
  };

  if (!currentUser) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Share Post with Friends</DialogTitle>
          <DialogDescription>
            Select friends to share this post with and add an optional message.
          </DialogDescription>
        </DialogHeader>
        
        {connectedFriends.length > 0 ? (
          <ScrollArea className="max-h-[200px] my-4 pr-3">
            <div className="space-y-3">
              {connectedFriends.map(friend => (
                <div key={friend.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50">
                  <Checkbox
                    id={`friend-share-${friend.id}`} // Ensure unique ID
                    checked={selectedFriends.includes(friend.id)}
                    onCheckedChange={() => handleToggleFriend(friend.id)}
                    aria-labelledby={`friend-label-share-${friend.id}`}
                  />
                  <Avatar className="h-8 w-8" data-ai-hint="friend avatar">
                    <AvatarImage src={friend.avatarUrl} alt={friend.name} />
                    <AvatarFallback>{getInitials(friend.name)}</AvatarFallback>
                  </Avatar>
                  <Label 
                    htmlFor={`friend-share-${friend.id}`} 
                    id={`friend-label-share-${friend.id}`} 
                    className="font-normal cursor-pointer flex-1"
                  >
                    {friend.name}
                  </Label>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground my-4 text-center">You don't have any connected friends to share with yet.</p>
        )}

        <Textarea
          placeholder="Add a message (optional)..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="min-h-[80px]"
        />

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={selectedFriends.length === 0}>
            <Send className="mr-2 h-4 w-4" />
            Share
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
