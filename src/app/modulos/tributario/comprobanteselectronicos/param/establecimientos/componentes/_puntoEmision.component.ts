import { EstablecimientosComponent } from './establecimientos.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-punto-emision',
    templateUrl: '_puntoEmision.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent],
})
export class PuntoEmisionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @Input()
    establecimiento: EstablecimientosComponent;

    public limpuestos: any = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtrbPuntoEmision', 'TTRBPUNTOEMISION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (this.estaVacio(this.establecimiento.registro.pk.cagencia)) {
            this.mostrarMensajeError("ESTABLECIMIENTO REQUERIDO");
            return;
        }
        super.crearNuevo();
        this.registro.pk.cagencia = this.establecimiento.registro.pk.cagencia;
        this.registro.pk.csucursal = this.establecimiento.registro.pk.csucursal;
        this.registro.pk.ccompania = this.establecimiento.registro.pk.ccompania;
        this.registro.activo = true;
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
    }

    consultar() {
        if (this.estaVacio(this.establecimiento.registro.pk.cagencia) || this.estaVacio(this.establecimiento.registro.pk.csucursal)) {
            return;
        };
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.cpersona, p.pk.ccompania)=(select u.cpersona, u.pk.ccompania from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuario and u.pk.ccompania=t.pk.ccompania)', 'npersona');

        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuario = reg.registro.mdatos.cusuario;
            this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
        }
    }
}
