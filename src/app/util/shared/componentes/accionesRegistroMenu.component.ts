import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, HostListener } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';

@Component({
    selector: 'acciones-reg-menu',
    templateUrl: 'accionesRegistroMenu.html',
    standalone: true,
    imports: [ButtonModule, MenuModule]
})

export class AccionesRegistroMenuComponent {

    @ViewChild('menureg')
    menureg: ElementRef;

    @Input()
    componente: BaseComponent;

    @Input()
    reg: any;

    @Input()
    mostrarEditar = true;

    @Input()
    mostrarEliminar = true;

    @Input()
    mostrarVisualizar = true;

    @Input()
    lacciones: any[];

    mostrarContextMenu = false;

    isToggleClick = false;

    @Input()
    width = 200;

    @Input()
    etiqueta = '';

    @Input()
    accionesEnd = true;

    right: any = 'inherit';

    left: any = 'inherit';

    top: any = 'inherit';

    @Output() eventoEliminar = new EventEmitter();

    //Acciones para controlar el menuitem
    menuItems: MenuItem[] = [];

    constructor(private confirmationService: ConfirmationService) {
    }

    ngOnInit() {
    }

    ngAfterViewInit() {
        // this.menureg.nativeElement.style.display = 'none';
    }

    toggle(event, menu: any) {
        this.cargarMenu();
        menu.toggle(event);
    }

    onClick(nmetodo) {
        this.componente[nmetodo](this.reg);
    }

    eliminarRegistro(reg: any) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea eliminar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.componente.selectRegistro(reg);
                this.componente.eliminar();
                this.eventoEliminar.emit({ registro: reg });
            }
        });
    }

    cargarMenu() {
        // Convertimos las acciones inyectadas a MenuItem[];
        let accionesMenu = this.lacciones?.map(acc => {
            if (!acc.label || !acc.metodo) {
                console.error(`Error en acción: ${JSON.stringify(acc)}`);
                return;
            }
            return {
                label: acc.label,
                icon: acc.icon || 'pi pi-cog',
                command: () => this.onClick(acc.metodo),
            };
        });

        accionesMenu ??= [];
        // Agregamos las opciones adicionales si cumplen las condiciones
        const opcionesExtra: MenuItem[] = [
            {
                label: 'Visualizar',
                icon: 'pi pi-search',
                command: () => this.componente.selectRegistro(this.reg),
                visible: this.mostrarVisualizar && ((!this.componente.editable && !this.componente.ins) || (!this.mostrarEditar && !this.mostrarEliminar))
            },
            {
                label: 'Editar',
                icon: 'pi pi-pencil',
                command: () => this.componente.selectRegistro(this.reg),
                visible: this.componente.editable && this.mostrarEditar
            },
            {
                label: 'Eliminar',
                icon: 'pi pi-trash text-red-600',
                command: () => this.eliminarRegistro(this.reg),
                visible: this.componente.del && this.mostrarEliminar
            }
        ];

        // this.menuItems = this.accionesEnd
        //     ? [...opcionesExtra, ...this.lacciones]
        //     : [...this.lacciones, ...opcionesExtra];

        this.menuItems = this.accionesEnd
            ? [...opcionesExtra, ...accionesMenu]
            : [...accionesMenu, ...opcionesExtra];

    }
}
