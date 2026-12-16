import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '../../../seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-ingreso-cobromovil',
  templateUrl: 'ingresocobroMovil.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class IngresoCobroMovilComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('tabla', { static: false }) tabla: ElementRef;
  @ViewChild('comentario', { static: false }) comentario: ElementRef;

  @ViewChild('reporte', { static: false })
  public jasper: JasperComponent;


  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  consultaRubros = true;

  public total = 0;

  public mensaje = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.consultar();
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  actualizar() {
    super.actualizar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.total)) {
      this.mostrarMensajeError('INGRESO MONTO');
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.comentario)) {
      this.mostrarMensajeError('COMENTARIO REQUERIDO');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.monto = this.total;
    this.rqMantenimiento.cusuariodeposito = this.mfiltros.cusuariodeposito;
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.mensaje = resp.mensaje;
    }
  }

  public sumaTotal() {
    this.total = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
          this.total += parseFloat(item.monto);
        }
      }
    }
    this.total = parseFloat(this.total.toFixed(2));
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/egresoingresoefectivo.jasper';
    if (this.tran === 12) {
      this.jasper.nombreArchivo = 'REPORTE-EGRESO-EFECTIVO';
    } else if (this.tran === 14) {
      this.jasper.nombreArchivo = 'REPORTE-INGRESO-EFECTIVO';
    } else if (this.tran === 15) {
      this.jasper.nombreArchivo = 'REPORTE-INGRESO-SEGUROS';
    }

    this.jasper.parametros.nreporte = this.titulo;

    const ctransaccion = [];
    ctransaccion.push(this.tran);

    this.jasper.parametros.ctr = ctransaccion;
    this.jasper.parametros.mensaje = this.mensaje;
    this.jasper.generaReporteCore();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
    this.ejecutarConsultaCatalogos();
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.cmoneda = pLista[0].value;
  }

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovUsuarios.acumularmensajes = true;
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuariodeposito = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.comentario.nativeElement.focus();
    }
  }

  public consultarDepositoMovil() {
    const rqConsulta: any = new Object();
    rqConsulta.cmonedadeposito = this.mfiltros.cmonedadeposito;
    rqConsulta.fcontabledeposito = this.fechaToInteger(this.mfiltros.fcontabledeposito);
    rqConsulta.cusuariodeposito = this.mfiltros.cusuariodeposito;
    rqConsulta.CODIGOCONSULTA = 'DEPOSITO-MOVIL';
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lregistros[0].monto = resp.montodeposito;
          this.sumaTotal();
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

}
