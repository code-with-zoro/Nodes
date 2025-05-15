
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import type { TodoItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Trash2, BellRing, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO, isPast, differenceInMinutes } from 'date-fns';

const LOCAL_STORAGE_TODO_KEY = "nodes_todo_items";
const LOCAL_STORAGE_NOTIFICATION_PERMISSION_KEY = "nodes_todo_notification_permission";

export function FloatingTodoList() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const { toast } = useToast();
  const [notificationPermission, setNotificationPermission] = useState<'granted' | 'denied' | 'default'>('default');

  useEffect(() => {
    const storedTodos = localStorage.getItem(LOCAL_STORAGE_TODO_KEY);
    if (storedTodos) {
      setTodos(JSON.parse(storedTodos));
    }
    const storedPermission = localStorage.getItem(LOCAL_STORAGE_NOTIFICATION_PERMISSION_KEY) as Notification['permission'] | null;
    if (storedPermission) {
      setNotificationPermission(storedPermission);
    } else if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_TODO_KEY, JSON.stringify(todos));
  }, [todos]);

  const requestNotificationPermission = useCallback(() => {
    if (!('Notification' in window)) {
      toast({ title: "Notifications not supported", description: "Your browser does not support desktop notifications.", variant: "destructive" });
      setNotificationPermission('denied');
      localStorage.setItem(LOCAL_STORAGE_NOTIFICATION_PERMISSION_KEY, 'denied');
      return;
    }
    if (notificationPermission === 'granted' || notificationPermission === 'denied') return;

    Notification.requestPermission().then((permission) => {
      setNotificationPermission(permission);
      localStorage.setItem(LOCAL_STORAGE_NOTIFICATION_PERMISSION_KEY, permission);
      if (permission === 'granted') {
        toast({ title: "Notifications Enabled", description: "You will now receive reminders for your tasks." });
      } else {
        toast({ title: "Notifications Disabled", description: "You can enable notifications in your browser settings.", variant: "default" });
      }
    });
  }, [notificationPermission, toast]);

  // Effect for checking reminders
   useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      todos.forEach(todo => {
        if (todo.dueDate && !todo.completed && !todo.reminded) {
          const dueDate = parseISO(todo.dueDate);
          // Remind if due date is past or within the next 5 minutes
          if (isPast(dueDate) || differenceInMinutes(dueDate, now) <= 5) {
            const message = `Reminder: "${todo.text}" is due ${isPast(dueDate) ? 'now' : `at ${format(dueDate, 'p')}`}.`;
            
            if (notificationPermission === 'granted') {
              new Notification("Task Reminder", { body: message, icon: '/favicon.ico' });
            } else {
              toast({
                title: "Task Reminder",
                description: message,
                duration: 10000, // Longer duration for in-app reminder
              });
            }
            // Mark as reminded to avoid spamming
            setTodos(prevTodos => prevTodos.map(t => t.id === todo.id ? { ...t, reminded: true } : t));
          }
        }
      });
    };

    const intervalId = setInterval(checkReminders, 60 * 1000); // Check every minute
    return () => clearInterval(intervalId);
  }, [todos, notificationPermission, toast]);


  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text: newTodoText.trim(),
      completed: false,
      reminded: false,
    };
    setTodos(prevTodos => [newTodo, ...prevTodos]);
    setNewTodoText('');
  };

  const handleToggleComplete = (id: string) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
  };

  const handleDueDateChange = (id: string, dueDate: string) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, dueDate, reminded: false } : todo // Reset reminded status when due date changes
      )
    );
  };

  return (
    <Card className="h-full flex flex-col border-none shadow-none rounded-none">
      <CardHeader className="py-4 px-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <BellRing className="w-5 h-5 text-primary" />
          My To-Do List & Reminders
        </CardTitle>
         {notificationPermission === 'default' && (
          <Button variant="link" size="sm" onClick={requestNotificationPermission} className="p-0 h-auto text-xs text-primary">
            Enable Desktop Reminders
          </Button>
        )}
        {notificationPermission === 'denied' && (
            <p className="text-xs text-muted-foreground">Desktop reminders are disabled. You can enable them in browser settings.</p>
        )}
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-4 pt-0">
        <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
          <Input
            type="text"
            placeholder="Add a new task..."
            value={newTodoText}
            onChange={(e) => setNewTodoText(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!newTodoText.trim()}>
            <PlusCircle className="h-5 w-5" />
            <span className="sr-only">Add Task</span>
          </Button>
        </form>
        <ScrollArea className="h-[calc(100%-60px)] pr-3"> {/* Adjust height based on surrounding elements */}
          {todos.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No tasks yet. Add one above!</p>
          ) : (
            <ul className="space-y-3">
              {todos.map(todo => (
                <li
                  key={todo.id}
                  className={`flex flex-col p-3 rounded-md border transition-all ${
                    todo.completed ? 'bg-muted/50 opacity-70' : 'bg-card hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      id={`todo-${todo.id}`}
                      checked={todo.completed}
                      onCheckedChange={() => handleToggleComplete(todo.id)}
                      aria-labelledby={`todo-label-${todo.id}`}
                    />
                    <label
                      htmlFor={`todo-${todo.id}`}
                      id={`todo-label-${todo.id}`}
                      className={`flex-1 text-sm cursor-pointer ${todo.completed ? 'line-through text-muted-foreground' : ''}`}
                    >
                      {todo.text}
                    </label>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete Task</span>
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pl-8">
                     <Input
                        type="datetime-local"
                        value={todo.dueDate || ''}
                        onChange={(e) => handleDueDateChange(todo.id, e.target.value)}
                        className="h-8 text-xs flex-1"
                        min={new Date().toISOString().slice(0, 16)} // Prevent selecting past dates/times
                      />
                  </div>
                   {todo.dueDate && !todo.completed && (
                    <p className={`text-xs mt-1 pl-1 ${isPast(parseISO(todo.dueDate)) ? 'text-destructive' : 'text-muted-foreground'}`}>
                      Due: {format(parseISO(todo.dueDate), "MMM d, p")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
