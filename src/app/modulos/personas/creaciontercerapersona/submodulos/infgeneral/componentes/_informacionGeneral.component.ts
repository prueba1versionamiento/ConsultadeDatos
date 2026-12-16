import { Component, OnInit, AfterViewInit, Input, ViewChild, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Message } from '@cima/libreria/Message';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-informacion-general',
    templateUrl: '_informacionGeneral.html',
    standalone: false
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    public cargacomponente: boolean = false;

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @Input()
    natural: BaseComponent;

    @Input()
    detalle: BaseComponent;

    @Input()
    adicional: BaseComponent;

    @Input() identificacion: string;
    @Input() tipoIdentificacion: string;

    public msgserror: Message[];

    ocultaRepActualizacion = true;

    // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
    public mostrareditar = false;

    public mostrarDialogoReporte = false;

    public ocultarEditar = true;

    public esactualizacion: boolean;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.mostrareditar = true;
        this.detalle.registro.cusuarioing = this.appService.dtoServicios.mradicacion.cusuario;
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['identificacion'] || changes['tipoIdentificacion']) {
            if (this.detalle?.registro) {
                this.detalle.registro.identificacion = this.identificacion;
                this.detalle.registro.tipoidentificacdetalle = this.tipoIdentificacion;
            }
        }
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        this.msgserror = [];
        let trimIdentificacion = this.detalle.registro.identificacion.replace(/\s/g, "");
        if (trimIdentificacion.length < 5) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES' }];
            return;
        }
        this.detalle.registro.identificacion = trimIdentificacion;
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') { }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {

    }

    eventoBotonEditar(ocultarBoton: boolean) {
        this.ocultarEditar = ocultarBoton;
    }

    validarEspacio(event: KeyboardEvent) {
        if (event.key === ' ') {
            event.preventDefault();
        }
    }

    public postQuery(resp: any) {

    }
}
