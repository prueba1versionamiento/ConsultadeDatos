import { Component, OnInit, AfterViewInit, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '../../../shared/shared.module';

@Component({
    selector: 'app-listamultiple',
    templateUrl: './listamultiple.component.html',
    standalone: true,
    imports: [SharedModule],
})
export class ListamultipleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    litems = [];

    @Input()
    mostrarCrear = false;

    @Input()
    mostrarEditar = false;

    @Input()
    mostrarEliminar = false;

    @Input()
    campoeditar = 'mdatos.permiteeditar';

    @Input()
    campoeliminar = 'mdatos.permiteeliminar';

    @Input()
    netiqueta = 'nombre';

    /**
     * Variable que indica si el permiso es por item o general:
     * - Si es general se habilitan los permisos con los campos: mostrarEditar, mostrarEliminar
     * - Si es por item se habilitan los permisos ademas de los campos: mostrarEditar, mostrarEliminar, tambien debe estar en true los campos: campoeditar, campoeliminar
     * - El campo: mostrarCrear, es siempre general
     */
    @Input()
    permisoporitem = false;

    @Output()
    eventoCrear = new EventEmitter();

    @Output()
    eventoEditar = new EventEmitter();

    @Output()
    eventoEliminar = new EventEmitter();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'LISTAMULTIPLE', 'LISTAMULTIPLE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
    }

    ngAfterViewInit() {
    }

    crearItem() {
        this.eventoCrear.emit();
    }

    editarItem(item) {
        this.eventoEditar.emit({ registro: item });
    }

    eliminarItem(item: any) {
        this.eventoEliminar.emit({ registro: item });
    }
}
