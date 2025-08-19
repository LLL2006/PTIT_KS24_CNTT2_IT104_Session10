function parseDateTime(dateTimeStr: string): Date | null {
    const parts = dateTimeStr.trim().split(" ");
    if (parts.length < 1) {
        return null;
    }

    const datePart = parts[0];
    const timePart = parts[1] || "00:00";
    
    if (!datePart) {
        return null;
    }
    
    const dateParts = datePart.split("/");
    const timeParts = timePart.split(":");
    
    if (dateParts.length !== 3 || timeParts.length !== 2) {
        return null;
    }

    const day = parseInt(dateParts[0]!);
    const month = parseInt(dateParts[1]!);
    const year = parseInt(dateParts[2]!);
    const hour = parseInt(timeParts[0]!);
    const minute = parseInt(timeParts[1]!);

    if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute)) {
        return null;
    }

    return new Date(year, month - 1, day, hour, minute);
}

class Passenger {
    private static counter = 1;
    public passengerId: number;

    constructor(
        public name: string,
        public passportNumber: string
    ) {
        this.passengerId = Passenger.counter++;
    }

    getDetails(): string {
        return `ID: ${this.passengerId}, Tên: ${this.name}, Số hộ chiếu: ${this.passportNumber}`;
    }
}

abstract class Flight {
    public bookedSeats: number = 0;

    constructor(
        public flightNumber: string,
        public origin: string,
        public destination: string,
        public departureTime: Date,
        public capacity: number
    ) {}

    bookSeat(): void {
        if (!this.isFull()) {
            this.bookedSeats++;
        }
    }

    isFull(): boolean {
        return this.bookedSeats >= this.capacity;
    }

    abstract calculateBaggageFee(weight: number): number;
    abstract getFlightType(): string;
    abstract getTicketPrice(): number;

    getDetails(): string {
        const departureStr = this.departureTime.toLocaleString('vi-VN');
        return `Số hiệu: ${this.flightNumber}, ${this.origin} → ${this.destination}, Khởi hành: ${departureStr}, Ghế: ${this.bookedSeats}/${this.capacity}`;
    }
}

class DomesticFlight extends Flight {
    calculateBaggageFee(weight: number): number {
        return weight * 50000; 
    }

    getFlightType(): string {
        return "Nội địa";
    }

    getTicketPrice(): number {
        return 1500000;
    }
}

class InternationalFlight extends Flight {
    calculateBaggageFee(weight: number): number {
        return weight * 10 * 25000; 
    }

    getFlightType(): string {
        return "Quốc tế";
    }

    getTicketPrice(): number {
        return 15000000; 
    }
}

class Booking {
    private static counter = 1;
    public bookingId: number;
    public totalCost: number;

    constructor(
        public passenger: Passenger,
        public flight: Flight,
        public numberOfTickets: number
    ) {
        this.bookingId = Booking.counter++;
        
        this.totalCost = flight.getTicketPrice() * numberOfTickets;
    }

    getBookingDetails(): string {
        return `ID đặt vé: ${this.bookingId}, Hành khách: ${this.passenger.name}, Chuyến bay: ${this.flight.flightNumber}, Số vé: ${this.numberOfTickets}, Tổng tiền: ${this.totalCost.toLocaleString()}đ`;
    }
}

class GenericRepository<T> {
    private items: T[] = [];

    add(item: T): void {
        this.items.push(item);
    }

    getAll(): T[] {
        return this.items;
    }

    find(predicate: (item: T) => boolean): T | undefined {
        return this.items.find(predicate);
    }

    findIndex(predicate: (item: T) => boolean): number {
        return this.items.findIndex(predicate);
    }

    remove(predicate: (item: T) => boolean): void {
        const index = this.findIndex(predicate);
        if (index !== -1) {
            this.items.splice(index, 1);
        }
    }
}

class AirlineManager {
    private flightRepo: GenericRepository<Flight> = new GenericRepository<Flight>();
    private passengerRepo: GenericRepository<Passenger> = new GenericRepository<Passenger>();
    private bookingRepo: GenericRepository<Booking> = new GenericRepository<Booking>();

    addFlight(flight: Flight): void {
        this.flightRepo.add(flight);
        console.log(`Thêm chuyến bay ${flight.flightNumber} thành công!`);
    }

    addPassenger(name: string, passportNumber: string): void {
        const passenger = new Passenger(name, passportNumber);
        this.passengerRepo.add(passenger);
        console.log(`Thêm hành khách thành công! ID: ${passenger.passengerId}`);
    }

    createBooking(passengerId: number, flightNumber: string, numberOfTickets: number): Booking | null {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        if (!passenger) {
            console.log("Không tìm thấy hành khách!");
            return null;
        }

        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return null;
        }

        if (flight.bookedSeats + numberOfTickets > flight.capacity) {
            console.log("Không đủ chỗ trống!");
            return null;
        }

        for (let i = 0; i < numberOfTickets; i++) {
            flight.bookSeat();
        }

        const booking = new Booking(passenger, flight, numberOfTickets);
        this.bookingRepo.add(booking);
        
        console.log("Đặt vé thành công!");
        console.log(booking.getBookingDetails());
        return booking;
    }

    cancelBooking(bookingId: number): void {
        const booking = this.bookingRepo.find(b => b.bookingId === bookingId);
        if (!booking) {
            console.log("Không tìm thấy giao dịch đặt vé!");
            return;
        }

        booking.flight.bookedSeats -= booking.numberOfTickets;
        
        this.bookingRepo.remove(b => b.bookingId === bookingId);
        console.log(`Hủy đặt vé ${bookingId} thành công!`);
    }

    listAvailableFlights(origin: string, destination: string): void {
        const availableFlights = this.flightRepo.getAll().filter(flight => 
            flight.origin.toLowerCase() === origin.toLowerCase() &&
            flight.destination.toLowerCase() === destination.toLowerCase() &&
            !flight.isFull()
        );

        if (availableFlights.length === 0) {
            console.log("Không có chuyến bay nào còn chỗ trống!");
            return;
        }

        console.log(`=== CHUYẾN BAY CÒN CHỖ TRỐNG: ${origin} → ${destination} ===`);
        availableFlights.forEach(flight => {
            console.log(flight.getDetails() + ` - Loại: ${flight.getFlightType()}`);
        });
    }

    listBookingsByPassenger(passengerId: number): void {
        const passengerBookings = this.bookingRepo.getAll().filter(booking => 
            booking.passenger.passengerId === passengerId
        );

        if (passengerBookings.length === 0) {
            console.log("Hành khách chưa đặt vé nào!");
            return;
        }

        console.log(`=== VÉ ĐÃ ĐẶT CỦA HÀNH KHÁCH ID: ${passengerId} ===`);
        passengerBookings.forEach(booking => {
            console.log(booking.getBookingDetails());
        });
    }

    calculateTotalRevenue(): number {
        return this.bookingRepo.getAll().reduce((total, booking) => total + booking.totalCost, 0);
    }

    countFlightsByType(): void {
        const flightTypeCount = this.flightRepo.getAll().reduce((acc: { [key: string]: number }, flight) => {
            const type = flight.getFlightType();
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});

        console.log("=== THỐNG KÊ CHUYẾN BAY THEO LOẠI ===");
        Object.entries(flightTypeCount).forEach(([type, count]) => {
            console.log(`${type}: ${count} chuyến`);
        });
    }

    updateFlightTime(flightNumber: string, newDepartureTime: Date): void {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return;
        }

        const oldTime = flight.departureTime.toLocaleString('vi-VN');
        flight.departureTime = newDepartureTime;
        const newTime = newDepartureTime.toLocaleString('vi-VN');
        
        console.log(`Cập nhật giờ bay thành công! ${flightNumber}: ${oldTime} → ${newTime}`);
    }

    getFlightPassengerList(flightNumber: string): void {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!flight) {
            console.log("Không tìm thấy chuyến bay!");
            return;
        }

        const flightBookings = this.bookingRepo.getAll().filter(booking => 
            booking.flight.flightNumber === flightNumber
        );

        if (flightBookings.length === 0) {
            console.log("Chuyến bay chưa có hành khách nào đặt vé!");
            return;
        }

        console.log(`=== DANH SÁCH HÀNH KHÁCH CHUYẾN BAY ${flightNumber} ===`);
        flightBookings.map(booking => {
            console.log(`${booking.passenger.name} (${booking.passenger.passportNumber}) - ${booking.numberOfTickets} vé`);
            return booking;
        });
    }

    listAllPassengers(): void {
        const passengers = this.passengerRepo.getAll();
        if (passengers.length === 0) {
            console.log("Chưa có hành khách nào!");
            return;
        }
        
        console.log("=== DANH SÁCH HÀNH KHÁCH ===");
        passengers.forEach(passenger => {
            console.log(passenger.getDetails());
        });
    }

    listAllFlights(): void {
        const flights = this.flightRepo.getAll();
        if (flights.length === 0) {
            console.log("Chưa có chuyến bay nào!");
            return;
        }
        
        console.log("=== DANH SÁCH TẤT CẢ CHUYẾN BAY ===");
        flights.forEach(flight => {
            console.log(flight.getDetails() + ` - Loại: ${flight.getFlightType()}`);
        });
    }
}

const airlineManager = new AirlineManager();
let choice: number;

do {
    console.log(`
======== MENU QUẢN LÝ HÃNG HÀNG KHÔNG ========
1. Thêm hành khách mới
2. Thêm chuyến bay mới
3. Tạo giao dịch đặt vé
4. Hủy giao dịch đặt vé
5. Hiển thị chuyến bay còn trống theo tuyến
6. Hiển thị vé đã đặt của hành khách
7. Tính tổng doanh thu
8. Đếm số lượng chuyến bay theo loại
9. Cập nhật giờ bay
10. Xem danh sách hành khách của chuyến bay
11. Hiển thị tất cả hành khách
12. Hiển thị tất cả chuyến bay
13. Thoát chương trình
=============================================
    `);

    choice = parseInt(prompt("Nhập lựa chọn: ") || "0");

    switch (choice) {
        case 1: {
            const name = prompt("Tên hành khách: ") || "";
            const passportNumber = prompt("Số hộ chiếu: ") || "";
            airlineManager.addPassenger(name, passportNumber);
            break;
        }

        case 2: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const origin = prompt("Nơi đi: ") || "";
            const destination = prompt("Nơi đến: ") || "";
            const departureTimeStr = prompt("Thời gian khởi hành (dd/mm/yyyy hh:mm): ") || "";
            const capacity = parseInt(prompt("Sức chứa: ") || "0");
            const flightType = parseInt(prompt("Loại chuyến bay (1. Nội địa, 2. Quốc tế): ") || "0");

            const departureTime = parseDateTime(departureTimeStr);
            if (!departureTime) {
                console.log("Định dạng thời gian không hợp lệ! Sử dụng: dd/mm/yyyy hh:mm");
                break;
            }

            let flight: Flight;
            if (flightType === 1) {
                flight = new DomesticFlight(flightNumber, origin, destination, departureTime, capacity);
            } else if (flightType === 2) {
                flight = new InternationalFlight(flightNumber, origin, destination, departureTime, capacity);
            } else {
                console.log("Loại chuyến bay không hợp lệ!");
                break;
            }

            airlineManager.addFlight(flight);
            break;
        }

        case 3: {
            const passengerId = parseInt(prompt("ID hành khách: ") || "0");
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const numberOfTickets = parseInt(prompt("Số lượng vé: ") || "0");

            airlineManager.createBooking(passengerId, flightNumber, numberOfTickets);
            break;
        }

        case 4: {
            const bookingId = parseInt(prompt("ID đặt vé cần hủy: ") || "0");
            airlineManager.cancelBooking(bookingId);
            break;
        }

        case 5: {
            const origin = prompt("Nơi đi: ") || "";
            const destination = prompt("Nơi đến: ") || "";
            airlineManager.listAvailableFlights(origin, destination);
            break;
        }

        case 6: {
            const passengerId = parseInt(prompt("ID hành khách: ") || "0");
            airlineManager.listBookingsByPassenger(passengerId);
            break;
        }

        case 7: {
            const totalRevenue = airlineManager.calculateTotalRevenue();
            console.log(`Tổng doanh thu: ${totalRevenue.toLocaleString()}đ`);
            break;
        }

        case 8:
            airlineManager.countFlightsByType();
            break;

        case 9: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            const newTimeStr = prompt("Thời gian mới (dd/mm/yyyy hh:mm): ") || "";
            
            const newDepartureTime = parseDateTime(newTimeStr);
            if (!newDepartureTime) {
                console.log("Định dạng thời gian không hợp lệ! Sử dụng: dd/mm/yyyy hh:mm");
                break;
            }

            airlineManager.updateFlightTime(flightNumber, newDepartureTime);
            break;
        }

        case 10: {
            const flightNumber = prompt("Số hiệu chuyến bay: ") || "";
            airlineManager.getFlightPassengerList(flightNumber);
            break;
        }

        case 11:
            airlineManager.listAllPassengers();
            break;

        case 12:
            airlineManager.listAllFlights();
            break;

        case 13:
            console.log("Thoát chương trình...");
            break;

        default:
            console.log("Lựa chọn không hợp lệ!");
    }
} while (choice !== 13);