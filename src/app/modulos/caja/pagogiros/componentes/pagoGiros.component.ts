import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovRemesadorasComponent } from '../../lov/remesadoras/componentes/lov.remesadoras.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-pago-giros',
    templateUrl: 'pagoGiros.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovPaisesComponent, LovRemesadorasComponent, JasperModule],
})
export class PagoGirosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild("LovPersonasComponent", { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovRemesadorasComponent, { static: false })
    private lovremesadoras: LovRemesadorasComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    public lmotivopago: SelectItem[] = [{ label: '...', value: null }];

    public controllavado = false;

    public licitudfondos = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajGiroPago', 'GIROPAGO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.selectRegistro(this.registro);
        super.actualizarFormulario();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        if (this.controllavado) {
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = this.registro.valor.toString();
            this.rqMantenimiento.valorcheque = "0";
            this.rqMantenimiento.mismoduenio = false;
            this.rqMantenimiento.nombrepersonatran = this.registro.remitente;
            this.rqMantenimiento.nombrepersonatran = this.registro.remitente;
            this.rqMantenimiento.observacionlicitud = this.registro.mdatos.npais + " | " + this.registro.mdatos.nremesadora + " | " + this.obtenernombremotivo();
            this.rqMantenimiento.numerolicitud = this.registro.documento;
            this.rqMantenimiento.tipotransaccion = 4;//OTROS

        }
        this.rqMantenimiento.monto = this.registro.valor
        this.rqMantenimiento.cpersona = this.registro.cpersonabeneficiario;
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
        }
    }

    validaGrabar() {
        if (this.estaVacio(this.registro.cpersonabeneficiario) || this.estaVacio(this.registro.cmotivopago) || this.estaVacio(this.registro.cremesadora) ||
            this.estaVacio(this.registro.cpaisenvio) || this.estaVacio(this.registro.documento) || this.estaVacio(this.registro.remitente) || this.estaVacio(this.registro.valor)) {
            this.mostrarMensajeError('DEBE COMPLETAR LOS CAMPOS REQUERIDOS');
            return;
        }
        return super.validaGrabar();
    }

    /**Muestra lov de personas a la vista. */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonabeneficiario = reg.registro.cpersona;
            this.registro.mdatos.npersona = reg.registro.nombre;
            this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
            this.mcampos.identificacion = reg.registro.tipoidentificacion;
        }
    }

    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpaisenvio = reg.registro.pk;
            this.registro.mdatos.npais = reg.registro.nombre;
        }
    }

    /**Muestra lov de remesadoras */
    mostrarLovRemesadoras(): void {
        this.lovremesadoras.mfiltros.pagos = true;
        this.lovremesadoras.showDialog();
        this.lovremesadoras.consultar();
    }

    /**Retorno de lov de remesadoras. */
    fijarLoRemesadorasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cremesadora = reg.registro.pk;
            this.registro.mdatos.nremesadora = reg.registro.mdatos.nremesadora
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const colmotivo = super.crearConsulta('TcajGiroMotivoPago', 'Y', 't.pk', {}, {});
        colmotivo.cantidad = 100;
        this.addConsultaCatalogos('MOTIVOSPAGO', colmotivo, this.lmotivopago, this.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '4/licitud_fondos.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS_' + this.registro.cpersonabeneficiario;

        // Agregar parametros
        this.lavado.parametros.cpersona = this.registro.cpersonabeneficiario;
        this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
        this.lavado.parametros.monto = this.registro.valor + '|number';
        this.lavado.parametros.mismodepositante = this.estaVacio(this.mcampos.mismodepositante) ? false : this.mcampos.mismodepositante;

        this.lavado.parametros.tipoidentificaciontitular = this.mcampos.tipoidentificacion;
        this.lavado.parametros.identificaciontitular = this.mcampos.identificacion;
        this.lavado.parametros.npersonatitular = this.mcampos.npersona;

        this.lavado.parametros.tipoidentificaciontercero = this.rqMantenimiento.tipoidentipersonatran;
        this.lavado.parametros.identificaciontercero = this.rqMantenimiento.identipersonatran;
        this.lavado.parametros.npersonatercero = this.rqMantenimiento.nombrepersonatran;

        this.lavado.generaReporteCore();
    }

    obtenernombremotivo() {
        let nombremotivo = "";
        this.lmotivopago.forEach(motivo => {
            if (motivo.value == this.registro.cmotivopago) {
                nombremotivo = motivo.label;
            }
        });
        return nombremotivo;
    }
}
