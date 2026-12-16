import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-tarjetadebito-vista',
    templateUrl: 'lovTarjetadebito.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class LovTarjetadebitoComponent extends BaseComponent implements OnInit {

    @Input()
    componentePadre: BaseComponent;

    @ViewChild('lovper', { static: false })
    public lovPersonas: LovPersonasComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoTarjetadebito = new EventEmitter();
    displayLov = false;
    public mostrarDialogoPerona = true;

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
        this.rqConsulta.CODIGOCONSULTA = 'LOVPROSUPPLYLISTA';
        this.rqConsulta.filtros = this.mfiltros;
        this.rqConsulta.identificacion = this.mfiltros.identificacion;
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
        if (resp.cod === 'OK') {
            this.lregistros = resp.mdatos
        }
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

        this.eventoTarjetadebito.emit({ registro: evento.data });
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

    showDialogPersona() {
        this.lovPersonas.displayLov = true;
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.limpiarMensajes();
        this.limpiarMensajes();
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        this.limpiarMensajes();
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.tipopersona = reg.registro.tp;

            this.mfiltros.identificacion = this.mcampos.identificacion;
            this.mfiltros.cpersona = this.mcampos.cpersona;
            this.consultar();
            this.showDialog();
        }
    }

    mostrarLovTarjetadebito(): void {
        super.limpiarMensajes();
        this.limpiarMensajes();
        this.lovPersonas.limpiarMensajes();
        this.componentePadre.limpiarMensajes();
        if (this.mostrarDialogoPerona) {
            this.showDialogPersona();
        } else {
            this.displayLov = true;
        }
    }

}
