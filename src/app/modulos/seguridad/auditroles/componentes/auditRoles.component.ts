import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DataViewModule } from 'primeng/dataview';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';



@Component({
    selector: 'app-audit',
    templateUrl: 'auditRoles.html',
    standalone: true,
    imports: [SharedModule, DataViewModule, RadioButtonModule, JasperModule],
})
export class AuditRolesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    public lcampospks = [];

    public lcampos = [];

    public lcamposet = [];

    public lperfiles: SelectItem[] = [{ label: '...', value: null }];

    public ctransaccion = 3;

    public lmeses: SelectItem[] = [{ label: '...', value: null }];

    public laccion: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public cantidad = 0;

    public rangoFechas: Date[];

    public fechainicio: Date;

    public fechafin: Date;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TsegAuditoriaInsDel', 'AUDIT', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);

        this.rqConsulta.contarregistros = true;
    }

    ngAfterViewInit() {
        this.laccion.push({ label: 'CREADO', value: 1 });
        this.laccion.push({ label: 'MODIFICADO', value: 2 });
        this.laccion.push({ label: 'ELIMINADO', value: 3 });

        this.consultarCatalogos();
    }

    crearNuevo() {
        // NO APLICA A ESTA PAGINA
    }

    actualizar() {
        // NO APLICA A ESTA PAGINA
    }

    eliminar() {

    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.lcampospks = [];
        this.lcampos = [];
        this.lcamposet = [];

        const fpk = JSON.parse(registro.pkregistro)['f'];
        for (const i in fpk) {
            if (fpk.hasOwnProperty(i)) {
                this.lcampospks.push(fpk[i]);
            }
        }

        const f = JSON.parse(registro.valorregistro)['f'];
        for (const i in f) {
            if (f.hasOwnProperty(i)) {
                if (registro.tipo === 'MODIFICADO' && (f[i].c === 'cusuarioing' || f[i].c === 'cusuariomod' || f[i].c === 'fingreso' ||
                    f[i].c === 'fmodificacion' || f[i].c === 'optlock')) {
                    continue;
                }
                this.lcampos.push(f[i]);
            }
        }

        if (!this.estaVacio(registro.valoretiqueta)) {
            const et = JSON.parse(registro.valoretiqueta);
            for (const key in et) {
                if (et.hasOwnProperty(key)) {
                    this.lcamposet.push({ ce: key, ve: et[key] });
                }
            }
        }
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAAUDIT';
        this.crearDtoConsulta();
        super.consultar();
    }

    consultaAuditoria() {
        this.rqConsulta.generarreporte = false;
        this.rqConsulta.contarregistros = true;
        this.consultar();
    }

    llenarFechaMinima(anio, mes) {
        this.fechainicio = new Date();
        this.fechainicio.setFullYear(anio);
        this.fechainicio.setMonth(Number(mes - 1));
        this.fechainicio.setDate(1);
    }

    llenarFechaMaxima(anio, mes) {
        this.fechafin = new Date();
        this.fechafin.setFullYear(anio);
        this.fechafin.setMonth(Number(mes - 1));

        let lastDayOfMonth = new Date(this.fechafin.getFullYear(), this.fechafin.getMonth() + 1, 0);
        this.fechafin.setDate(lastDayOfMonth.getDate());
    }

    inicializaRangoFechas() {
        this.rangoFechas = null;
        this.llenarFechaMinima(this.rqConsulta.anio, this.rqConsulta.cmes);
        this.llenarFechaMaxima(this.rqConsulta.anio, this.rqConsulta.cmes);
    }

    cambiarRangoFechas() {
        this.rqConsulta.contarregistros = true;
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.rangoFechas)) {
            this.mostrarMensajeError('RANGO DE FECHAS REQUERIDO');
            return false;
        }
        return super.validaFiltrosConsulta();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.fecha', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'nt', 'i.pk.cmodulo = t.cmodulo and i.pk.ctransaccion = t.ctransaccion');
        consulta.addFiltroCondicion('ctransaccion', this.ctransaccion, '=');
        consulta.cantidad = 25;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.cmodulo = 2;
        if (this.rangoFechas != null) {
            this.rqConsulta.finicio = this.fechaToInteger(this.rangoFechas[0]);
            this.rqConsulta.ffin = this.fechaToInteger(this.rangoFechas[1]);
        }
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        const bytes = resp.reportebyte;
        if (resp.cod === 'OK' && bytes) {
            this.jasper.bytesPdf = bytes;
            this.jasper.mostrarDialogoGenerico = true;
        }
        if (!this.estaVacio(resp.cantidad)) {
            this.cantidad = resp.cantidad;
        }
        this.rqConsulta.generarreporte = false;
        this.rqConsulta.contarregistros = false;
    }

    grabar(): void {

    }

    descargarReporte(): void {
        if (this.estaVacio(this.lregistros)) {
            this.mostrarMensajeError('NO EXISTEN REGISTROS');
            return;
        }
        this.jasper.nombreReporteJasper = '2/auditoria_general.jasper';
        this.jasper.nombreArchivo = 'REPORTE_AUDITORIA_ROLES';

        this.jasper.agregarparametrosgenerales();
        this.jasper.agregarParametrosCore();
        this.jasper.parametros.anio = this.rqConsulta.anio + "|int";
        this.jasper.parametros.nmes = this.obtenerEtiqueta(this.rqConsulta.cmes, this.lmeses);

        this.rqConsulta.generarreporte = true;
        this.rqConsulta.mdatos.parametros = this.jasper.parametros;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaRol = super.crearConsulta('TsegRol', 'Y', 't.nombre', {}, {});
        consultaRol.cantidad = 100;
        this.addConsultaCatalogos('PERFILES', consultaRol, this.lperfiles, super.llenaListaCatalogo, 'pk.crol', null);

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const mfiltrosMetodo: any = { 'pk_ccatalogo': 4 };
        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.clegal', null, null, mfiltrosMetodo);
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos('MESES', consultaProf, this.lmeses, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public limpiaRegistros() {
        this.lregistros = [];
        this.consultaAuditoria();
    }

    postQueryCatalogos() {
        this.rqConsulta.anio = this.anioactual;
        this.rqConsulta.cmes = String(this.mesactual).padStart(2, '0');

        this.llenarFechaMinima(this.rqConsulta.anio, this.rqConsulta.cmes);
        this.llenarFechaMaxima(this.rqConsulta.anio, this.rqConsulta.cmes);
    }
}
