import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarouselModule } from 'primeng/carousel';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-transf-interbancaria',
    templateUrl: 'transfInterbancaria.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, CarouselModule, JasperModule]
})
export class TransfInterbancariaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('monto', { static: false })
    public monto: ElementRef;

    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];
    public lconcepto: SelectItem[] = [{ label: '...', value: null }];
    public ltipocuentabeneficiario: SelectItem[] = [{ label: '...', value: null }];
    public lparticipantes: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcomSpi1', 'SPI', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        super.crearNuevo();
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }


    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.registro.monto) || this.rqMantenimiento.monto <= 0) {
            this.mostrarMensajeError('MONTO DE LA TRANSFERENCIA DEBE SER MAYOR A CERO');
            return;
        }
        if (this.estaVacio(this.registro.cuentaclienteordenante)) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN DÉBITO REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        super.actualizar();
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaFiltrosConsulta('CAMPOS REQUERIDOS');
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.tipoidentificacion = resp.OPERACION.tipoidentificacion;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.registro.cuentaclienteordenante = this.mcampos.coperacionvista;

        this.monto.nativeElement.focus();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.registro.cuentaclienteordenante = reg.registro.coperacion;
        this.monto.nativeElement.focus();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const cPartici = super.crearConsulta('TcomSpiParticipantes', 'Y', 't.pk', null, null, { activo: true });
        cPartici.cantidad = 2000;
        this.addConsultaCatalogos('PARTICI', cPartici, this.lparticipantes, super.llenaListaCatalogo, 'pk.codigoinstitucion', null, false);

        const ctipoidben = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 7, activo: true });
        ctipoidben.cantidad = 20;
        this.addConsultaCatalogos('TIPOIDBEN', ctipoidben, this.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle', null, false);

        const cConsOpi = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, { pk_ccatalogo: 151, activo: true });
        cConsOpi.cantidad = 50;
        this.addConsultaCatalogos('CONCEPTO', cConsOpi, this.lconcepto, super.llenaListaCatalogo, 'pk.cdetalle', null, false);

        const cTipoCtaBen = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, { pk_ccatalogo: 150, activo: true });
        cTipoCtaBen.cantidad = 10;
        this.addConsultaCatalogos('TIPOCTA', cTipoCtaBen, this.ltipocuentabeneficiario, super.llenaListaCatalogo, 'pk.cdetalle', null, false);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PARTICI) {
            this.registro.codigoinstitucionreceptora = this.lparticipantes[0].value;
            this.registro.tipoidentificabencdetalle = this.ltipoidentificacion[0].value;
            this.registro.tipocuentabeneficdetalle = this.ltipocuentabeneficiario[0].value;
            this.registro.conceptocdetalle = this.lconcepto[0].value;
        }
    }
}
