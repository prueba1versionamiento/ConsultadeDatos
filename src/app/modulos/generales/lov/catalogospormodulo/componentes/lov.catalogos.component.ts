import { Component, OnInit, Output, EventEmitter, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '../../modulos/componentes/lov.modulos.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-catalogos',
    templateUrl: 'lov.catalogos.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovCatalogosPorModuloComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmod: LovModulosComponent;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCatalogo', 'LOVCATALOGO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        super.initLov(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mfiltrosigual.cmodulo = this.mod;
        this.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    mostrarLovModulo(): void {
        if (!this.lovmod.consulto) {
            this.lovmod.consultar();
        }
        this.lovmod.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovModuloSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;
            this.consultar();
        }
    }
}
