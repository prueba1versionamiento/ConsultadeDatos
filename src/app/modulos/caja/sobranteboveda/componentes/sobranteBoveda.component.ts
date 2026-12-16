import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-sobrante-boveda',
    templateUrl: 'sobranteBoveda.html',
    standalone: true,
    imports: [SharedModule],
})
export class SobranteBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    @ViewChild('tbldenomina', { static: true }) tbldenomina: ElementRef;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];
    public ldenominacion: SelectItem[] = [{ label: '...', value: null }];

    public nsucursal: string;
    public comentariosobrante: string;
    public nagencia: any;
    totalN: number;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'TcajTransferenciaDenomina', 'LTRANSFDENOMINACION', false, true); // true cuendo es pk compuesto
        this.componentehijo = this;
        this.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {// primero crea un registro
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    }

    actualizar() { // Cuando doy confirmar se ejecuta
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

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'DENOMINA-TRANS-BOVEDA';
        this.rqConsulta.mdatos.cmoneda = this.mfiltros.cmoneda;
        super.consultar();
    }


    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.total();
        setTimeout(() => {
            this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
        }, 100);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.totalN === undefined || this.totalN <= 0) {
            this.mostrarMensajeError('EL MONTO INGRESADO DEBE SER MAYOR A 0');
        }

        if (this.comentariosobrante == "" || this.comentariosobrante == null) {
            this.mostrarMensajeError('EL COMENTARIO NO PUEDE SER VACIO');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
        this.crearDtoMantenimiento();
        this.rqMantenimiento.monto = this.totalN;
        this.rqMantenimiento.comentario = this.comentariosobrante;

        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        const newArray = mantenimiento['ins'].filter(elem => (elem.cantidad == null || elem.cantidad == "0" || elem.cantidad == "") != true);
        mantenimiento['ins'] = newArray;
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);


        const mfiltros = { 'pk.cmoneda': 'USD' };
        const consultaDenominacion = super.crearConsulta('TcajDenominacion', 'Y', 't.pk.cdenominacion', mfiltros, null);
        consultaDenominacion.addSubquery('TcajTipoDenominacion ', 'nombre', 'ndenominacion', 'i.pk = t.ctipodenominacion');
        consultaDenominacion.cantidad = 20;
        this.addConsultaCatalogos('DENOMINACIONMONEDAS', consultaDenominacion, this.ldenominacion, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.DENOMINACIONMONEDAS)) {
            resp.DENOMINACIONMONEDAS.forEach(elem => {
                delete elem['optlock'];
                delete elem['ctipodenominacion'];
                elem['valordenominacion'] = elem['valor'];
                delete elem['valor'];
                delete elem.pk['cmoneda'];
                elem.pk['cusuarioorigen'] = this.appService.dtoServicios.mradicacion.cusuario;
                elem.pk['secuencia'] = null;
            });
            this.lregistros = resp.DENOMINACIONMONEDAS;
        }
    }

    public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);

        componentehijo.mfiltros.cmoneda = pLista[0].value;
        componentehijo.consultar();
    }

    subTotal(reg: any) {
        reg.esnuevo = true;
        //let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
        let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
        tmpTotal = parseFloat(tmpTotal.toFixed(2));
        reg.total = tmpTotal;
        this.total();
    }

    total() {
        this.totalN = 0;
        for (const registro of this.lregistros) {
            this.totalN += registro.total;
            //this.totalN += 0.00;
        }
        this.totalN = parseFloat(this.totalN.toFixed(2));
    }


    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cproducto = 4;
        this.lovOperacionVista.mfiltros.cpersona = 0; // Cero, es la institucion financiera.
        // this.lovOperacionVista.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

        // no cambiar esta cuenta 7483910 va para la coop Daquilema
        this.lovOperacionVista.mfiltrosesp.csucursal = ' in(' + this.appService.dtoServicios.mradicacion.csucursal + ') or coperacion = \'7483910\'';
        // para listar cuentas de todas las sucursales
        if (this.tran == 80 || this.tran == 81) {
            const suc = ' in(' + this.appService.dtoServicios.mradicacion.csucursal + ') or t.pk = \'7483910\'';
            const coperacion = ' or t.pk in (select i.pk.numerocuenta from TcajBancoCuentas i where i.mostrarentodassucursales = 1)'
            this.lovOperacionVista.mfiltrosesp.csucursal = suc + coperacion;
        }
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mcampos.nombre = reg.registro.nombre;
    }

}
