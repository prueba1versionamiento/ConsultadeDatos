import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { TablaAmortizacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { environment } from 'src/environments/environment';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-diferir-cuotas',
  templateUrl: 'diferircuotas.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, TablaAmortizacionComponent],
})
export class DiferirComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(TablaAmortizacionComponent, { static: true })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  public lrubrosvencidos = [];

  public ltipodiferimiento: SelectItem[] = [{ label: '...', value: null }];

  public iniciodiferimiento = false;

  public multiplecommit = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  // Inicia CONSULTA *********************

  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.mdatos.cuotasdiferir) && this.tran === 42) {
      this.mostrarMensajeError('NUMERO DE CUOTAS A DIFERIR REQUERIDAS');
      return;
    }

    if (this.estaVacio(this.rqMantenimiento.mdatos.cuotasdiferir) && this.tran === 45) {
      this.mostrarMensajeError('NUMERO DE CUOTAS A REPROGRAMAR REQUERIDAS');
      return;
    }

    if (this.rqMantenimiento.mdatos.cuotasdiferir <= this.mcampos.numcuotasven && this.tran === 42) {
      this.mostrarMensajeError('NUMERO DE CUOTAS A DIFERIR TIENE QUE SER MAYOR A LAS CUOTAS VENCIDAS MAS LA CUOTA ACTUAL');
      return;
    }
    if (!this.validarCuotaDiferir(this.rqMantenimiento.mdatos.cuotasdiferir)) {
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.ctipoarreglopagos = 'DIF'; // diferido
    this.rqMantenimiento.monto = 0;

    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: this.multiplecommit });
  }

  grabarDiferimiento(): void {
    if (this.grabo) {
      this.mostrarMensajeError('TRANSACCIÓN YA APLICADA');
      return;
    }
    this.multiplecommit = false;
    this.iniciodiferimiento = true;
    this.rqMantenimiento.essimulacion = false;
    this.grabar();
  }

  ejecutaSimulacion(): void {
    this.multiplecommit = true;
    this.iniciodiferimiento = false;
    this.rqMantenimiento.essimulacion = true;
    this.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (this.rqMantenimiento.essimulacion) {
      this.grabo = false;
    }

    this.tablaAmortizacionComponent.mcampos.nmeses = this.rqMantenimiento.mdatos.cuotasdiferir;
    // Hacer postquery con la respuesta del grabar
    if (this.rqMantenimiento.essimulacion) {
      this.tablaAmortizacionComponent.mcampos.coperacion = this.mcampos.coperacion;
      this.tablaAmortizacionComponent.postQuery(resp);
    } else {
      this.tablaAmortizacionComponent.mfiltrosigual.coperacion = this.mcampos.coperacion;
    }
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionCartera(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.mcampos.identificacion = resp.OPERACION[0].identificacion;
    this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
    this.mcampos.npersona = resp.OPERACION[0].n_persona;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.consultaValoresVencidosPorRubro();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionCartera(): void {
    this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion de cartera. */
  fijarLovOperacionCarteraSelec(reg: any): void {
    this.mcampos.cpersona = reg.registro.mcampos.cpersona;
    this.mcampos.identificacion = reg.registro.mcampos.identificacion;
    this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
    this.mcampos.npersona = reg.registro.mcampos.npersona;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.consultaValoresVencidosPorRubro();
  }


  private consultaValoresVencidosPorRubro() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTARUBROSVENCIDOSCARTERA';
    rqConsulta.coperacion = this.mcampos.coperacion;
    rqConsulta.valoresporcuota = false; // trae valores vencidos acumulados por csaldo.

    // consulta saldos de accruales de cuota en curso.
    rqConsulta.incluyecuotaencurso = true;
    rqConsulta.incluyepagoobligatorio = true;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lrubrosvencidos = resp.RUBROS;
          this.mcampos.ctabla = resp.CTABLA;
          this.mcampos.valorcuota = resp.VALORCUOTAACTUAL;
          this.mcampos.numcuotavencida = resp.NUMCUOTAVENCIADA;
          this.mcampos.fechacuotavencida = resp.FECHACUOTAVENCIDA;
          this.mcampos.numcuotaactual = resp.NUMCUOTAACTUAL;
          this.mcampos.fechacuotaactual = resp.FECHACUOTAACTUAL;
          this.mcampos.numcuotasven = resp.NUMCUOTASVENCIDAS;
          // this.rqMantenimiento.mdatos.cuotasdiferir = this.mcampos.numcuotasven >= 0 ? (this.mcampos.numcuotasven + 1) : 0;

          if (resp.CTABLA === 1) {
            this.rqMantenimiento.valorcuota = resp.VALORCUOTAACTUAL;
          }
          // se utiliza para todo tipo de tabla de amortizacion.
          this.rqMantenimiento.mantieneplazo = 0;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  /**Fija el valor de la cuota por defecto. */
  public actualizaValorCuota() {
    this.rqMantenimiento.valorcuota = null;
    if (this.rqMantenimiento.mantieneplazo === '0') {
      this.rqMantenimiento.valorcuota = this.mcampos.valorcuota;
    }

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosMetodo: any = { pk_ccatalogo: 9438, activo: true };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMetodo);
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('', consultaProf, this.ltipodiferimiento, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }

  public validarCuotaDiferir(cuota: number): boolean {
    if (cuota <= 0 || cuota >= 7 || this.estaVacio(cuota)) {
      this.mostrarMensajeError('NUMERO DE CUOTAS DEBE ESTAR ENTRE 1 Y 6');
      return false;
    }
    return true;
  }
}
