import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-devolucion-activos',
    templateUrl: 'devolucionActivos.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, JasperModule],
})
export class DevolucionActivosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstrat', 'ACTIVOSDEV', false, false);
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
        //this.crearDtoConsulta();
        this.rqConsulta.CODIGOCONSULTA = 'ACTIVOSASIGNADOS';
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const mfiltrosespa = {
            "t.pk= ": "d.pk.coperacion",
            "d.pk.casignacion= ": "a.pk",
            "a.cpersonaasignada= ": this.mcampos.cpersona,
            "t.casignacion ": "is not null"
        };
        const consulta = super.crearConsulta('TacfOperacionAsignacionDet d, TacfOperacionAsignacion a, TacfOperacion ', 'Y', '', null, mfiltrosespa);
        consulta.addSubquery('TacfOperacionAsignacion', 'fentrega', 'fentrega', 'i.pk=t.casignacion');
        consulta.addSubquery('TacfOperacionRecepcion', 'frecibe', 'frecibe', 'i.pk=d.crecepcion');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadoentrega', 'i.pk.ccatalogo=d.estconserventregaccatalogo and i.pk.cdetalle=d.estconserventregacdetalle');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestadorecibe', 'i.pk.ccatalogo=d.estconservrecibeccatalogo and i.pk.cdetalle=d.estconservrecibecdetalle');
        consulta.addSubquery('TacfOperacionAsignacionDet', 'obsentrega', 'obsentrega', 'i.pk.casignacion=t.casignacion and i.pk.coperacion=t.pk');
        consulta.addSubquery('TacfOperacionAsignacionDet', 'obsrecibe', 'obsrecibe', 'i.pk.casignacion=t.casignacion and i.pk.coperacion=t.pk');

        consulta.addSubqueryPorSentencia('select p.nombre from TgenTipoProducto p where (p.pk.cmodulo, p.pk.cproducto, p.pk.ctipoproducto)=(select o.cmodulo, o.cproducto, o.ctipoproducto from TacfOperacion o where o.pk=t.pk)', 'ntipo');

        consulta.cantidad = 150;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        //this.mfiltrosesp.crecepcion = 'is null';
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    public postQuery(resp: any) {
        const arrActivos = resp.ACTIVOSDEVOLUCION;
        this.lregistros = arrActivos.map(item => ({ ...item, seleccionado: false }));
        super.postQueryEntityBean(resp);

    }

    grabar(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError("SE REQUIERE SELECCIONAR DATOS DEL FUNCIONARIO");
            return;
        }
        //this.lmantenimiento = []; // Encerar Mantenimiento
        //this.crearDtoMantenimiento();
        const arrayUpddate = this.lregistros.filter(elem => elem.seleccionado);
        this.rqMantenimiento.lactivos = arrayUpddate;
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        const arrayUpddate = mantenimiento['upd'].filter(elem => elem.mdatos.seleccionado);
        mantenimiento['upd'] = arrayUpddate;
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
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
            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '13/devolucionactivos.jasper';
        this.jasper.nombreArchivo = 'DEVOLUCIÓN DE ACTIVOS';

        // Agregar parametros
        if (this.mcampos.cpersona == null || this.mcampos.cpersona == undefined) {
            this.mostrarMensajeError("SE REQUIERE DATOS DEL FUNCIONARIO");
            return;
        }

        this.jasper.parametros.cpersona = this.mcampos.cpersona;
        this.jasper.parametros.npersona = this.mcampos.npersona;
        this.jasper.parametros.identificacion = this.mcampos.identificacion;
        this.jasper.generaReporteCore();
    }
}
