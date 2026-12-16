import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TooltipModule } from 'primeng/tooltip';
@Component({
    selector: 'app-lov-asesor',
    templateUrl: 'lov.usuarios.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective, TooltipModule]
})
export class LovUsuariosOriginacionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    @Input()
    public mostrarSucursal = true;

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'LOVUSUARIOS', false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        this.consultarCatalogos();
    }

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'LOVUSUARIOS';

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 15;

        this.addConsulta(consulta);
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoCliente.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
        this.limpiarMensajes();
    }

    showDialog() {
        this.displayLov = true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
        consArea.cantidad = 1000;
        this.addConsultaCatalogos('AREA', consArea, this.lareas, super.llenaListaCatalogo, 'pk.carea');

        const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consSuc.cantidad = 30;
        this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    setearLsucursalesdelPadre(lsucursales: any) {
        this.lsucursales = lsucursales;
    }

    limpiarDatos(): void {
        this.mfiltrosigual.csucursal = null;
        this.mfiltrosigual.carea = null;
        this.mfiltrosigual.identificacion = null;
        this.mfiltros.nombre = null;
        this.mfiltros.cusuario = null;
        this.lregistros = [];
    }
}
