import { ApplicationConfig, provideZoneChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { LucideAngularModule, LogIn, Lock, Mail, ArrowRight, TrendingUp, Library, Users, Filter, Plus, Search, BookOpen, ScanLine, User, UserPlus, ArrowRightLeft, CheckCircle, AlertTriangle, LayoutDashboard, Edit, Trash2, ShieldAlert, LogOut, Sun, Moon, Bell, Menu, X, Settings, MoreVertical, Book, BookMarked, AlertCircle, Layers, Clock, Calendar, AlertOctagon, HeartHandshake, Trophy, Activity, ShoppingCart, PieChart, PackagePlus, DollarSign, Hash, Package, Save, ClipboardList, CreditCard, BarChart2, Inbox, PackageX, ChevronLeft, ChevronRight, Wrench, CalendarCheck, UserX, Database, Zap, Undo2 } from 'lucide-angular';

import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor, errorInterceptor])),
    provideAnimations(),
    importProvidersFrom(
      LucideAngularModule.pick({ LogIn, Lock, Mail, ArrowRight, TrendingUp, Library, Users, Filter, Plus, Search, BookOpen, ScanLine, User, UserPlus, ArrowRightLeft, CheckCircle, AlertTriangle, LayoutDashboard, Edit, Trash2, ShieldAlert, LogOut, Sun, Moon, Bell, Menu, X, Settings, MoreVertical, Book, BookMarked, AlertCircle, Layers, Clock, Calendar, AlertOctagon, HeartHandshake, Trophy, Activity, ShoppingCart, PieChart, PackagePlus, DollarSign, Hash, Package, Save, ClipboardList, CreditCard, BarChart2, Inbox, PackageX, ChevronLeft, ChevronRight, Wrench, CalendarCheck, UserX, Database, Zap, Undo2 })
    )
  ]
};
