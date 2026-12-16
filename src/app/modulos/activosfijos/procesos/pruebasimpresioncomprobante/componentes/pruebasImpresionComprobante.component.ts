import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-impresion-comprobante',
  templateUrl: 'pruebasImpresionComprobante.html',
  standalone: true,
  imports: [SharedModule, ImprimirComponent],
})
export class PruebasImpresionComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'IMPRESION', false);
    this.componentehijo = this;
  }

  @ViewChild(ImprimirComponent, { static: false })
  private imprimir: ImprimirComponent;

  ngOnInit() {
    super.init(this.formFiltros);
  }

  textoimpresion: string;

  opcionimpresion = 0;

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  // Inicia CONSULTA *********************
  consultar() {
    // NO APLICA
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    // NO APLICA
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    this.rqMantenimiento.tipoimpresion = this.opcionimpresion;

    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {

      //Imp. recibo
      if (this.opcionimpresion == 1) {
        this.imprimir.impresionService.imprimirTextoPlano(resp.textorecibo, this.appService.dtoServicios.mradicacion.host_imp_recibo, true, true);
      }

      //Imp. cabecera
      if (this.opcionimpresion == 2) {
        this.imprimirComprobante(resp.textocabecera);
      }

      //Imp. movimientos
      if (this.opcionimpresion == 3) {
        this.imprimirComprobante(resp.textomovimientos);
      }
    }
  }

  public imprimirComprobante(textoImpresion: string) {
    this.imprimir.impresionService.imprimirTextoPlano(textoImpresion, this.appService.dtoServicios.mradicacion.host_imp_slip);
  }

  public imprimerecibo() {
    this.opcionimpresion = 1;
    this.grabar();
  }

  public imprimecabecera() {
    this.opcionimpresion = 2;
    this.grabar();
  }

  public imprimemovimiento() {
    this.opcionimpresion = 3;
    this.grabar();
  }
}
