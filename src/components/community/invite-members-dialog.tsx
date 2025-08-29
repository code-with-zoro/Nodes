
"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { User, Users } from "lucide-react";

interface InviteMembersDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  communityName: string;
  currentUser: User | null;
}

export function InviteMembersDialog({ isOpen, onOpenChange, communityName, currentUser }: InviteMembersDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Invite Members to {communityName}
          </DialogTitle>
          <DialogDescription>
            Select connections to invite them to join your community.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-8 text-center text-muted-foreground">
            <p>(Feature coming soon)</p>
            <p className="text-sm">A list of your connections will appear here.</p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button type="button" disabled>Send Invites</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
