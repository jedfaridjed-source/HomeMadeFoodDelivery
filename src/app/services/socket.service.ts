import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket!: Socket;

  constructor(private http: HttpClient) {
    this.initSocket();
  }

  initSocket(): Observable<void> {
    return new Observable<void>((observer) => {
      this.socket = io('http://localhost:3000'); 
  
      const connectHandler = () => {
        observer.next();
        observer.complete();
      };
  
      const errorHandler = (error: any) => {
        observer.error(error);
      };
  
      this.socket.on('connect', connectHandler);
      this.socket.on('connect_error', errorHandler);
  
      // return () => {
      //   this.socket.disconnect();
      // };
    });
  }
  
  public joinLivreurRoom(livreurId: string): void {
    if (this.socket) {
      console.log('Socket is initialized. Emitting "join" event to livreur room.');
      this.socket.emit('join', livreurId);
      console.log('Livreur ID:', livreurId);
    } else {
      console.log('Socket is not initialized. Initializing socket and joining the livreur room.');
  
      // Initialize the socket and wait for it to connect
      this.initSocket().subscribe(() => {
        console.log('Socket initialized. Emitting "join" event to livreur room.');
        this.socket.emit('join', livreurId);
        console.log('Livreur ID:', livreurId);
      });
    }
  }



  public leaveLivreurRoom(livreurId: string): void {
    this.socket.emit('leave', livreurId);
  }

  public joinKoujinaRoom(koujinaId: string): void {
    if (this.socket) {
      console.log('Socket is initialized. Emitting "join" event to koujina room.');
      this.socket.emit('join', koujinaId);
      console.log('Koujina ID:', koujinaId);
    } else {
      console.log('Socket is not initialized. Initializing socket and joining the koujina room.');
  
      // Initialize the socket and wait for it to connect
      this.initSocket().subscribe(() => {
        console.log('Socket initialized. Emitting "join" event to koujina room.');
        this.socket.emit('join', koujinaId);
        console.log('Koujina ID:', koujinaId);
      });
    }
  }



  public leaveKoujinaRoom(koujinaId: string): void {
    this.socket.emit('leave', koujinaId);
  }

  public onMessageReceived(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('messageReceived', (message) => {
        observer.next(message);
        console.log(message, 'receive');
      });
    });
  }

  public sendMessage(livreurId: string, messageData: any): void {
    this.socket.emit('newMessage', messageData);
  }

  public emitNewMessage(messageData: any): void {
    this.socket.emit('newMessage', messageData);
  }


  public onNotification(): Observable<any> {
    return new Observable<any>((observer) => {
      if (!this.socket) {
        // If socket is not initialized, initialize it and wait for connection
        this.initSocket().subscribe(() => {
          // Once socket is initialized, subscribe to the 'notification' event
          this.socket.on('notification', (notification: any ={}) => {
            observer.next(notification);
            console.log(notification,'from service');
            
          });
        });
      } else {
        
        // If socket is already initialized, directly subscribe to the 'notification' event
        this.socket.on('notification', (notification: any ={}) => {
          observer.next(notification);
          console.log(notification,'from service');
        });
      }
  
      // Returning a teardown logic function to unsubscribe when the subscription is no longer needed
      return () => {
        if (this.socket) {
          this.socket.off('notification');
        }
      };
    });
  }
  

  public emit(event: string, data: any): void {
    this.socket.emit(event, data);
    console.log(event,'event from service ');
    
  }
  public getSocketId(): string {
  return this.socket?.id;
  }

  public on(event: string): Observable<any> {
    return new Observable(observer => {
      if (this.socket) {
        this.socket.on(event, data => {
          observer.next(data);
        });
      }else if(!this.socket){ 
console.log('not socket from on call' );

      }else {
        observer.error('Socket is not initialized');
      }
    });
  }

  public emitNotification(id: string, message: string ): void {
    console.log(id,'Id',message);
    
    this.socket.emit('notification', { id, message });
  }
 
  // public playNotificationSound(): Observable<void> {
  //   return new Observable<void>(observer => {
  //     this.socket.on('play-notification-sound', () => {
  //       observer.next();
  //     });
  //   });
  // }
  public getMessagesByLivreurId(livreurId: string): Observable<any> {
    return this.http.get<any>(`http://localhost:3000/messages/livreur/${livreurId}`);
  }

  public getMessagesById(id: string): Observable<{ message: {}; id: any }> {
    console.log(id, ' here id from service ');
    return this.http.get<{ message: {}; id: any }>(`http://localhost:3000/messages/${id}`);
  }
  public sendCall(livreurMessageData: any): Observable<any> {
    return new Observable(observer => {
      if (!this.socket) {
        this.initSocket().subscribe(() => {
          this.socket.emit('send-call', livreurMessageData);
          console.log(livreurMessageData, 'from service');
        });
      } else {
        this.socket.emit('send-call', livreurMessageData);
        console.log(livreurMessageData, 'from service');
      }
  
      const responseCallback = (response: any) => {
        observer.next(response);
        console.log(response);
        this.socket.off('call-response', responseCallback); // Remove the event listener
      };
  
      const cancelCallback = () => {
        const cancelResponse = {
          status: 'cancelled',
          message: 'Call cancelled by the user',
          cancelled: true // Add a cancelled property to indicate it's a cancellation response
        };
        observer.next(cancelResponse);
        console.log(cancelResponse);
        this.socket.off('call-cancel', cancelCallback); // Remove the event listener for call cancellation
      };
  
      this.socket?.on('call-response', responseCallback);
      this.socket?.on('call-cancel', cancelCallback);
    
  
    });
  }
  
  public sendCallCancel(): void {
    if (this.socket) {
      this.socket.emit('send-call-cancel');
    }
  }
  // public sendCall(livreurMessageData: any): Observable<any> {
  //   return new Observable(observer => {
  //     if (!this.socket) {
  //       this.initSocket().subscribe(() => {
  //         this.socket.emit('send-call', livreurMessageData);
  //         console.log(livreurMessageData, 'from service');
  //       });
  //     } else {
  //       this.socket.emit('send-call', livreurMessageData);
  //       console.log(livreurMessageData, 'from service');
  //     }
  
  //     const responseCallback = (response: any) => {
  //       observer.next(response);
  //       console.log(response);
  //       this.socket.on('call-response', responseCallback); // Remove the event listener
  //     };
  
  //     this.socket?.on('call-response', responseCallback);
  //     console.log(responseCallback,'from service the response call back ');
      
  //   });
  // }
  
  
  // public sendCall(livreurMessageData: any): Observable<any> {
  //   return new Observable(observer => {
  //     if (!this.socket) {
  //       this.initSocket().subscribe(() => {
  //         this.socket.emit('send-call', livreurMessageData);
  //         console.log(livreurMessageData, 'from service');
  //       });
  //     } else {
  //       this.socket.emit('send-call', livreurMessageData);
  //       console.log(livreurMessageData, 'from service');
  //     }
  
  //     const responseCallback = (response: any) => {
  //       observer.next(response);
  //       console.log(response);
  //       this.socket.off('call-response', responseCallback); // Remove the event listener
  //     };
  
  //     this.socket?.on('call-response', responseCallback);
  //   });
  // }
  
  // public sendCall(livreurMessageData: any): Observable<any> {
  //   return new Observable(observer => {
  //     if (!this.socket) {
  //       this.initSocket().subscribe(() => {
  //         this.socket.emit('send-call', livreurMessageData);
  //         console.log(livreurMessageData,'from service ');
          
  //       });
  //     } else {
  //       this.socket.emit('send-call', livreurMessageData);
  //       console.log(livreurMessageData,'from service ');
  //     }
  
  //     this.socket?.on('call-response', (response: any) => {
  //       observer.next(response);
  //       console.log(response);
        
  //     });
  //   });
  // }
  
}


