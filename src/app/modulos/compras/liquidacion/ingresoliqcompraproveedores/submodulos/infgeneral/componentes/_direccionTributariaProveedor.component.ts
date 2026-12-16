import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-direccion-proveedor',
    template: ``,
    standalone: true
})
export class DireccionProveedorComponent extends BaseComponent implements OnInit, AfterViewInit {

    public ltiporegimenfiscalexterior: SelectItem[] = [{ label: '...', value: null }];

    public lafirmacion: SelectItem[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperPersonaDireccion', 'DIRECCIONPROVEEDOR', true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();

        this.lafirmacion = [];
        this.lafirmacion.push({ label: 'NO', value: false });
        this.lafirmacion.push({ label: 'SI', value: true });
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        //
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        if (this.estaVacio(this.mfiltrosigual.pk_cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA EN DIRECCIONES');
        }

        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        //
    }
}