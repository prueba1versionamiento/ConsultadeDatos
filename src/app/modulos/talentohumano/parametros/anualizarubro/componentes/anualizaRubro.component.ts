import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-anualizarubro',
    templateUrl: 'anualizaRubro.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class AnualizaRubroComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public lmonsaldo: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuAnualizaRubro', 'ANUALIZARUBRO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
        this.registro.pk.csaldo = null;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.registro.pk.cpersona = registro.pk.cpersona;
        this.registro.pk.csaldo = registro.pk.csaldo;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 't.pk.csaldo=i.pk');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.pk_cpersona)) {
            this.mostrarMensajeError('CÓDIGO DE PERSONA REQUERIDO');
            return false;
        }
        return true;
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        if (this.estaVacio(this.registro.pk.cpersona)) {
            return this.mostrarMensajeError('FALTA ASIGNAR CÓDIGO DE PERSONA')
        }

        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSaldoMonto = super.crearConsulta('TmonSaldo', 'Y', 't.pk', { cmodulo: 14 }, { pk: "in ('DC','DT','FR')" });
        consultaSaldoMonto.cantidad = 10;
        this.addConsultaCatalogos('MONTOSALDO', consultaSaldoMonto, this.lmonsaldo, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        // this.lovPersonas.mfiltrosesp.pk_cpersona = 'in(select e.cpersona from TthuEmpleado e)';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_cpersona = reg.registro.cpersona;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.consultar();
        }
    }

}
