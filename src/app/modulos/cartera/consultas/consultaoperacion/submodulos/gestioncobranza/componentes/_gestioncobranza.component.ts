import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DetallesGestionComponent } from './_detallesGestion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-gestion-cobranza',
    templateUrl: '_gestioncobranza.html',
    standalone: true,
    imports: [SharedModule, DetallesGestionComponent],
})
export class GestionCobranzaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DetallesGestionComponent, { static: true })
    detalleGestion: DetallesGestionComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcobGestion', 'COBGESTION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    public selectRegistro(registro: any) {
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        this.mfiltrosigual.csaldo = this.mcampos.csaldo;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cgestion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipogestion', 'i.pk.ccatalogo = t.tipogestionccatalogo and i.pk.cdetalle = t.tipogestioncdetalle');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonagestion', 'i.pk.cpersona = t.cpersonagestor');
        consulta.addSubquery('TcobGestionAccion', 'fpromesapago', 'fpromesa', 'i.pk.cgestion = t.pk.cgestion and i.pk.coperacion = t.pk.coperacion');
        consulta.cantidad = 500;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return !this.estaVacio(this.mcampos.csaldo);
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
    }

    public informacionGestion(reg: any) {
        this.detalleGestion.registro = reg;
        this.detalleGestion.consultar();
        this.detalleGestion.mostrarDialogoGenerico = true;

    }
}
