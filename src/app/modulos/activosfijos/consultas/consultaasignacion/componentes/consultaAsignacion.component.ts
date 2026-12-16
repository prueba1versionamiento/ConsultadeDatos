import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cons-asignaciones',
    templateUrl: 'consultaAsignacion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule],
})
export class ConsultaAsignacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public lestadosConservacion: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacionAsignacionDet', 'ASIGNACIONES', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        super.crearNuevo();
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
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.casignacion, t.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TacfOperacion', 'nombre', 'nactivo', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TacfOperacion', 'valorreavaluo', 'valorreavaluo', 'i.pk=t.pk.coperacion');
        consulta.addSubquery('TacfOperacion', 'valorcompra', 'valorcompra', 'i.pk=t.pk.coperacion');

        consulta.addSubquery('TacfOperacionAsignacion', 'fentrega', 'fentrega', 'i.pk=t.pk.casignacion');
        consulta.addSubquery('TacfOperacionRecepcion', 'frecibe', 'frecibe', 'i.pk=t.crecepcion');

        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadoentrega', 'i.pk.ccatalogo=t.estconserventregaccatalogo and i.pk.cdetalle=t.estconserventregacdetalle');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadorecibe', 'i.pk.ccatalogo=t.estconservrecibeccatalogo and i.pk.cdetalle=t.estconservrecibecdetalle');
        consulta.addSubqueryPorSentencia('select p.nombre from TgenTipoProducto p where (p.pk.cmodulo, p.pk.cproducto, p.pk.ctipoproducto)=(select o.cmodulo, o.cproducto, o.ctipoproducto from TacfOperacion o where o.pk=t.pk.coperacion)', 'ntipo');

        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosesp.crecepcion = 'is null';
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mfiltrosesp.pk_casignacion = 'in(select a.pk from TacfOperacionAsignacion a where a.cpersonaasignada = ' + reg.registro.cpersona + ') ';
            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9375, activo: true });
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos('ESTADOCONSERV', consultaProf, this.lestadosConservacion, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    descargarReporte(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            return;
        }
        this.jasper.nombreReporteJasper = '13/activosasignados.jasper';
        this.jasper.nombreArchivo = 'ACTIVOS_ASIGNADOS';
        this.jasper.parametros.cpersona = this.mcampos.cpersona;
        this.jasper.parametros.npersona = this.mcampos.npersona;
        this.jasper.parametros.identificacion = this.mcampos.identificacion;

        this.jasper.generaReporteCore();
    }
}
