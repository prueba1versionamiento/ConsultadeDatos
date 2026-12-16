import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-lov-proveedor',
    templateUrl: 'lov.proveedor.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovProveedorComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public isValidaProveedor = true;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'LOVPROVEEDORES', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVPROVEEDORES';
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosigual['prov.activo'] = true;

        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 15;
        consulta.addFiltroCondicion('pk_cpersona', this.mfiltros.pk_cpersona, '=', 'long');
        consulta.addFiltroCondicion('pk_ccompania', this.mfiltrosigual.pk_ccompania, '=', 'int');

        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public seleccionaRegistro(evento) {
        if (this.isValidaProveedor && !evento.data.esprov) {
            this.mostrarMensajeError('DEBE SELECCIONAR UN PROVEEDOR');
            return;
        }
        this.eventoLov.emit({ registro: evento.data });
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    encerarFiltros() {
        this.mfiltros.pk_cpersona = null;
        this.mfiltros.identificacion = null;
        this.mfiltros.nombre = null;
        this.lregistros = [];
    }

}
