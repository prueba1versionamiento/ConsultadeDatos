import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-operacion-vista',
    templateUrl: 'lovOperacionVista.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovOperacionVistaComponent extends BaseComponent implements OnInit {

    @Input()
    componentePadre: BaseComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoOperVista = new EventEmitter();
    displayLov = false;

    public lmodulo: SelectItem[] = [{ label: '...', value: null }];

    public propietarioaoperacionrequerido = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisOperacion', 'LOVOPERVISTA', false, true);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVOPERVISTA';
        this.rqConsulta.filtros = this.mfiltros;
        // verifica productos certificados y ahorro programado
        if (this.componentePadre) {
            if (this.componentePadre.tran === 50 || this.componentePadre.tran === 56) {
                this.rqConsulta.permitecuentasacumulacion = '1';
                this.rqConsulta.permitecertificadosaportacion = '1';
            }
        }

        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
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

    private fijarFiltrosConsulta() {
    }

    seleccionaRegistro(evento: any) {
        const registro = evento.data;
        registro.mcampos = this.mcampos;
        if (!this.estaVacio(this.mcampos.cpersona)) {
            registro.mcampos.cpersona = this.mcampos.cpersona;
        }
        if (!this.estaVacio(this.mfiltros.cpersona)) {
            registro.mcampos.cpersona = this.mfiltros.cpersona;
        }

        this.eventoOperVista.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        if (this.propietarioaoperacionrequerido && this.estaVacio(this.mfiltros.cpersona) && this.estaVacio(this.mfiltrosigual.cpersona)) {
            super.mostrarMensajeError('PROPIETARIO DE LA OPERACIÓN REQUERIDO');
            return;
        }
        // Encerar los filtros de consultas anteriores.
        // this.lregistros = [];
        this.displayLov = true;
    }
}
