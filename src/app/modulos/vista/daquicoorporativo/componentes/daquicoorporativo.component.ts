import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, FilterService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { AltaDenominacionComponent } from './../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { Table } from 'primeng/table';
import { CobroI } from '../interfaces/daquicorporativo.interface';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-daquicoorporativo',
  templateUrl: 'daquicoorporativo.html',
  standalone: true,
  imports: [SharedModule, AltaDenominacionComponent, ConfirmDialogModule, ImprimirComponent, JasperModule],
})
export class DaquiCooporativoComponent extends BaseComponent implements OnInit {

  listadeudas: CobroI[] = [];
  listaexito: any = [];
  listaerrores: any = [];
  todos = false;
  montoTotal: number = 0;
  ispagoparcial: boolean = false;
  totalCuentasAll: number = 0;
  valorAdicionalAplicado: boolean = false;
  VALOR_ADICIONAL_APLICADO: string = "1"
  public controaltadenominacion = false;
  public isFrmAltaDenominacion = false;
  public imprimeAltaDenominacion = false;
  public numerocueenta: any;
  public nombrepersonatran: any;

  @ViewChild(ImprimirComponent, { static: false })
  private imprimir: ImprimirComponent;

  @ViewChild(AltaDenominacionComponent, { static: false })
  private billetes: AltaDenominacionComponent;

  @ViewChild(JasperComponent, { static: false })
  public altadenominacion: JasperComponent;

  @ViewChild('tabladeuda', { static: false }) tabla: Table;

  constructor(router: Router, appService: AppService, private filterService: FilterService) {
    super(router, appService, 'DAQUICOOPORATIVO', 'MOVIMIENTO', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarRubros(); // para rubros estaticos.
    this.mfiltros.fechacorte = this.fechaactual;
    this.filterService.register('ARRAY-SOME', (value, filters) => {
      let isCorrect: boolean = false;
      if (filters === '0') {
        if (value === null || value === '0') {
          isCorrect = true;
        }
      } else {
        if (value === '1') {
          isCorrect = true;
        }
      }
      return isCorrect;
    })
  }


  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mfiltros.identificacion === undefined || this.mfiltros.identificacion == "") {
      super.mostrarMensajeError('NÚMERO DE IDENTIFICACIÓN REQUERIDA');
      return;
    }
    this.listadeudas = [];
    this.rqConsulta.identificacion = this.mfiltros.identificacion;
    this.rqConsulta.fechacorte = this.fechaToString(this.mfiltros.fechacorte);
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTADAQUICOORPORATIVO';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod == 'OK') {
      this.listadeudas = resp.listadeudas;
      this.armarMontoDescuento(this.listadeudas);
      this.totalMontoCobros();
      this.isPagoParcial();
      let ldeudas = this.listadeudas;
      if (ldeudas) {
        ldeudas.forEach(item => {
          if (!this.estaVacio(item.NUMEROCUENTA)) {
            this.numerocueenta = item.NUMEROCUENTA;
            this.nombrepersonatran = item.DESCRIPCION;
          }
        });
      }
    }
    // this.montototalCobrar();
    super.postQueryEntityBean(resp);
    this.isPagoParcial();
  }

  isPagoParcial() {
    const checkedstring: string = this.ispagoparcial ? '1' : '0';
    this.tabla.filter(checkedstring, 'COBROPARCIAL', 'ARRAY-SOME');
    if (this.ispagoparcial) {
      this.montoTotal = 0;
      setTimeout(() => {
        if (this.tabla.filteredValue !== null) {
          this.calcularMontoLdeudaFilter();
        } else {
          this.calcularMontoLdeuda();
        }
      }, 305);
    } else {
      setTimeout(() => {
        this.armarMontoDescuento(this.tabla.filteredValue);
        this.totalMontoCobros(true);
      }, 305);
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = [];
    if (!this.grabo) {
      this.rqMantenimiento.codigo = this.mfiltros.identificacion;
      this.rqMantenimiento.fechacorte = this.mfiltros.fechacorte;
      const ispagoparcials: string = this.ispagoparcial ? '1' : '0';
      this.rqMantenimiento.iscobroparcial = ispagoparcials;
      this.rqMantenimiento.cmoneda = 'USD';
      this.rqMantenimiento.identipersonatran = this.mfiltros.identificacion;
      this.rqMantenimiento.nombrepersonatran = this.nombrepersonatran;
      if (this.ispagoparcial) {
        super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(3));
        let ldeudaspagar: CobroI[] = this.sortFechaPago();
        // ldeudaspagar = this.sortCodigo(ldeudaspagar);
        this.rqMantenimiento.listadeudas = this.ldeudasCumplidasPorMonto(ldeudaspagar);
        this.rqMantenimiento.montoparcial = this.montoTotal;

      }
      if (!this.ispagoparcial) {
        let deudaspagar: CobroI[] = this.listadeudas.filter(deuda => deuda.PAGAR != undefined && deuda.PAGAR && (deuda.COBROPARCIAL === '0' || deuda.COBROPARCIAL === null));
        let resultadoValidacion = this.validarPrelacion(deudaspagar);
        if (resultadoValidacion.valido == false) {
          this.mostrarMensajeError(resultadoValidacion.mensaje.toUpperCase());
          return;
        }
        super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(3));
        this.rqMantenimiento.listadeudas = deudaspagar;
      }
      if (this.controlBilletesAltaDenominacion(this.controaltadenominacion)) {
        return;
      }

      super.grabar();
    } else {
      this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
    }
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      if (resp.cod === 'OK') {
        this.imprimir.ejecutar(resp, true, this.tran === 8 ? true : false);
      }
    }
    if (!this.estaVacio(resp.controaltadenominacion) && resp.controaltadenominacion) {
      this.controaltadenominacion = resp.controaltadenominacion;
      if (!this.estaVacio(this.rqMantenimiento.origen) && !this.estaVacio(this.rqMantenimiento.destino)) {
        this.rqMantenimiento.origendenominacion = this.rqMantenimiento.origen;
        this.rqMantenimiento.destinodenominacion = this.rqMantenimiento.destino;
      }
    }
  }

  ldeudasCumplidasPorMonto(lista: CobroI[]): CobroI[] {
    let ldeudacumplida: CobroI[] = [];
    let montoacumulado: number = 0;
    for (const deuda of lista) {
      if (montoacumulado == this.montoTotal) {
        break;
      }

      if (deuda.COBROPARCIAL === "1") {
        if (deuda.MONTOTOTAL <= this.montoTotal && montoacumulado < this.montoTotal) {
          montoacumulado += deuda.MONTOTOTAL;
          deuda.PAGAR = true;
          ldeudacumplida.push(deuda);
        }

        if (deuda.MONTOTOTAL >= this.montoTotal && montoacumulado < this.montoTotal) {
          montoacumulado += deuda.MONTOTOTAL;
          deuda.PAGAR = true;
          ldeudacumplida.push(deuda);
        }
      }
    }
    return ldeudacumplida;
  }

  sortCodigo(lista: CobroI[]): CobroI[] {
    return lista.sort((a, b) => {
      const codigoA = a.CODIGO.toUpperCase();
      const codigoB = b.CODIGO.toUpperCase();
      if (codigoA < codigoB) {
        return -1;
      }
      if (codigoA > codigoB) {
        return 1;
      }
      return 0;
    });
  }

  sortFechaPago(): CobroI[] {
    return this.listadeudas.
      sort((a, b) => {
        if (typeof a.FECHAPAGO === 'object' && typeof b.FECHAPAGO === 'object') {
          const parseDateB = b.FECHAPAGO as Date;
          const parseDateA = a.FECHAPAGO as Date;
          return parseDateA.getTime() - parseDateB.getTime();
        } else {
          const parseDateB = b.FECHAPAGO as string;
          const parseDateA = a.FECHAPAGO as string;
          return new Date(parseDateA).getTime() - new Date(parseDateB).getTime();
        }
      });
  }
  /**
   * metodo para calcular el monto de cobros no parciales
   */
  actualizarTodo() {
    this.montoTotal = 0;
    this.listadeudas.forEach(deuda => {
      deuda.PAGAR = this.todos
      if (this.todos && (deuda.COBROPARCIAL === '0' || deuda.COBROPARCIAL === null)) {
        this.montoTotal = parseFloat(this.montoTotal.toString()) + deuda.MONTOTOTAL;
      }
    });
  }

  totalMontoCobros(isRefactFilter?: boolean) {
    if (isRefactFilter) {
      if (this.tabla.filteredValue !== null) {
        this.calcularMontoLdeudaFilter();
      } else {
        this.calcularMontoLdeuda();
      }
    } else {
      this.calcularMontoLdeuda();
    }
  }

  calcularMontoLdeudaFilter() {
    let totalParcialTabla: number = 0;
    this.tabla.filteredValue.forEach(deuda => {
      totalParcialTabla += deuda.MONTOTOTAL;
    });
    this.totalCuentasAll = totalParcialTabla;
  }

  calcularMontoLdeuda() {
    let totalParcialTabla: number = 0;
    this.listadeudas.forEach(deuda => {
      totalParcialTabla += deuda.MONTOTOTAL;
    });
    this.totalCuentasAll = totalParcialTabla;
  }


  public montototalCobrar(reg?: CobroI) {
    if (reg.PAGAR && this.ispagoparcial && this.montoTotal > this.totalCuentasAll) {
      this.mostrarMensajeError("EL MONTO A PAGAR NO DEBE SER MAYOR AL MONTO TOTAL DE COBROS");
    }

    let montoacumulado: number = 0;
    this.listadeudas.forEach(deuda => {
      if (deuda.PAGAR) {
        montoacumulado += deuda.MONTOTOTAL;
      }
    });
    this.montoTotal = montoacumulado;

  }


  fijarValorBilletes(data: any) {
    // this.tbldeposito['el'].nativeElement.getElementsByTagName('input')[0].focus();
    // this.numpapeleta.nativeElement.focus();
  }

  private llenarRubros() {
    this.lregistros = [];
    this.lregistros.push({ idreg: 1, rubro: 1, nombre: 'EFECTIVO', monto: null });
  }

  mostrarDetalleBilletes(): void {
    if (!this.controaltadenominacion) {
      if (this.mod === 5 && this.tran === 800) {
        this.billetes.mostrarDialogoFiltro();
      } else {
        this.billetes.mostrarDialogo();
      }
    }
  }

  private validarPrelacion(deudaspagar: CobroI[]): { valido: boolean, mensaje: string } {
    let listaPagosNoParciales: CobroI[] = this.listadeudas.filter(deuda => (deuda.COBROPARCIAL === '0' || deuda.COBROPARCIAL === null));
    let mensaje = '';
    let valido = true;

    if (deudaspagar.length === 0) {
      mensaje = "Seleccione un cobro";
      valido = false;
    }

    // Verificar que la primera cuota seleccionada es la primera cuota de la lista
    else if (deudaspagar[0].IDCOBRO !== listaPagosNoParciales[0].IDCOBRO) {
      mensaje = `No se puede efectuar el pago debido a que tiene la cuota 1 con fecha de pago ${listaPagosNoParciales[0].FECHAPAGO}) pendiente por cancelar.`;
      valido = false;
    }

    // Verificar que las cuotas seleccionadas son secuenciales
    else {
      for (let i = 0; i < deudaspagar.length; i++) {
        if (deudaspagar[i].IDCOBRO !== listaPagosNoParciales[i].IDCOBRO) {
          mensaje = `No se puede efectuar el pago debido a que tiene la cuota ${i + 1} con fecha de pago ${listaPagosNoParciales[i].FECHAPAGO} pendiente por cancelar.`;
          valido = false;
          break;
        }
      }
    }

    return { valido, mensaje };
  }

  private armarMontoDescuento(lista: any[]): void {
    for (let cobro of lista) {
      if (cobro.COBROPARCIAL === "0" || this.estaVacio(cobro.COBROPARCIAL)) {
        this.rubrosCobrosNoParciales(cobro);
      } else {
        this.valorAdicionalAplicado = false;
        this.rubrosCobrosParciales(cobro);
      }

    }
  }

  rubrosCobrosNoParciales(cobro: any) {
    const now = new Date();
    const nowNormalized = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    if (cobro.VALORADICIONAL === null) {
      cobro.VALORADICIONAL = 0;
    }
    if (cobro.PORCENTAJEDESCUENTO === null || cobro.DIASDEGRACIA === null) {
      cobro.MONTODESCUENTO = 0;
    } else {
      // const fechaPago = new Date(cobro.FECHAPAGO);
      const fechaPago = new Date(cobro.FECHAPAGO + 'T00:00:00-05:00');
      // Si COBROPARCIAL es "0", entonces no aplica pago parcial
      if (cobro.COBROPARCIAL === "0") {
        // Si estamos en el mismo mes y año de fechaPago
        if (nowNormalized.getMonth() === fechaPago.getMonth() && nowNormalized.getFullYear() === fechaPago.getFullYear()) {
          // Comprobar si estamos en el rango de días de gracia para aplicar un descuento
          if (nowNormalized.getDate() <= cobro.DIASDEGRACIA) {
            const valorReal = cobro.MONTOREAL;
            const montoDescuento = valorReal * (cobro.PORCENTAJEDESCUENTO / 100);
            cobro.MONTODESCUENTO = montoDescuento;
            cobro.MONTOTOTAL = valorReal - montoDescuento;
            //NO APLICA EL VALOR ADICIONAL DEBIDO QUE ESTA DENTRO DE LOS DIAS DE GRACIA
            cobro.VALORADICIONAL = 0;
            cobro.APLICAVALORADICIONAL = "0";
          } else {
            //pasaron los días de gracia
            cobro.MONTODESCUENTO = 0;
            //APLICAR PENALIZACION, AGREGAR VALOR ADICIONAL
            this.establecerValorFijo(cobro);
          }
        }
        // Si la fecha de pago está en un mes anterior al actual
        else if (fechaPago < new Date(nowNormalized.getFullYear(), nowNormalized.getMonth(), 1)) {
          cobro.MONTODESCUENTO = 0;
          // cobro.MONTOTOTAL = cobro.MONTOREAL;
          // Aplicar logica para el VALOR ADICIONAL: si tiene un pago atrasado del mes anterior
          this.establecerValorFijo(cobro);
        }
        // Si la fecha de pago está en un mes posterior al actual
        else {
          const valorReal = cobro.MONTOREAL;
          const montoDescuento = valorReal * (cobro.PORCENTAJEDESCUENTO / 100);
          cobro.MONTODESCUENTO = montoDescuento;
          cobro.MONTOTOTAL = valorReal - montoDescuento;
          //NO APLICA EL VALOR ADICIONAL DEBIDO QUE ESTA EN UN MES POSTERIOR
          cobro.VALORADICIONAL = 0;
          cobro.APLICAVALORADICIONAL = "0";
        }
      }
    }
  }

  private establecerValorFijo(cobro: any) {
    const valorReal = cobro.MONTOREAL;
    const valorAdicional = cobro.VALORADICIONAL;
    cobro.MONTOTOTAL = valorReal + valorAdicional;
    cobro.APLICAVALORADICIONAL = "1";
  }

  rubrosCobrosParciales(cobro: any) {
    const now = new Date();
    const nowNormalized = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    // Restablecer el valor adicional aplicado basado en el estado actual de cobro.APLICAVALORADICIONAL
    this.valorAdicionalAplicado = cobro.APLICAVALORADICIONAL === this.VALOR_ADICIONAL_APLICADO;

    if (cobro.VALORADICIONAL === null || cobro.DIASDEGRACIA === null) {
      cobro.VALORADICIONAL = 0;
      if (!this.valorAdicionalAplicado) { // Solo resetea APLICAVALORADICIONAL si el valor adicional no ha sido aplicado antes
        cobro.APLICAVALORADICIONAL = "0";
      }
    } else {
      const fechaPago = new Date(cobro.FECHAPAGO + 'T00:00:00-05:00');
      if (cobro.COBROPARCIAL === "1") {
        // Si estamos en el mismo mes y año de fechaPago
        if (nowNormalized.getMonth() === fechaPago.getMonth() && nowNormalized.getFullYear() === fechaPago.getFullYear()) {
          // Comprobar si estamos en el rango de días de gracia
          if (nowNormalized.getDate() <= cobro.DIASDEGRACIA) {
            // Dentro de los días de gracia, no se aplica valor adicional
            if (!this.valorAdicionalAplicado) { // Verificar si el valor adicional no se ha aplicado previamente
              cobro.VALORADICIONAL = 0;
              cobro.APLICAVALORADICIONAL = "0";
            }
          } else {
            // Pasaron los dias de gracia, se aplica la penalizacion de agregar valor adicional
            this.establecerValorFijoCobrosParciales(cobro); // Aplicar valor adicional
          }
        } else if (fechaPago < new Date(nowNormalized.getFullYear(), nowNormalized.getMonth(), 1)) {
          this.establecerValorFijoCobrosParciales(cobro); // Aplicar valor adicional si la fecha de pago es de un mes anterior y no se ha aplicado antes
        } else if (!this.valorAdicionalAplicado) { // No se aplica valor adicional si estamos en un mes posterior y no se ha aplicado antes
          cobro.VALORADICIONAL = 0;
          cobro.APLICAVALORADICIONAL = "0";
        }
      }
    }
  }

  private establecerValorFijoCobrosParciales(cobro: any) {
    if (!this.valorAdicionalAplicado) {
      const valorAdicional = cobro.VALORADICIONAL;
      cobro.MONTOTOTAL += valorAdicional; // Sumar valor adicional al monto total solo si no ha sido aplicado antes
      cobro.APLICAVALORADICIONAL = "1";
      this.valorAdicionalAplicado = true; // Marcar que el valor adicional ha sido aplicado
    }
  }

  public controlBilletesAltaDenominacion(control: boolean): boolean {
    let controlRetur: boolean = false;
    if (control) {
      if (!this.imprimeAltaDenominacion) {
        this.mostrarMensajeError('IMPRIMA EL REPORTE EL DOCUMENTO DE BILLETES DE ALTA DENOMINACION PARA CONTINUAR');
        controlRetur = true;
      }
      this.rqMantenimiento.isFrmAltaDenominacion = this.isFrmAltaDenominacion;
      if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
        this.rqMantenimiento.mismoduenio = false;
      } else {
        this.rqMantenimiento.mismoduenio = true;
      }
    }
    return controlRetur;
  }

  descargarReporteAltaDenominacion(): void {
    this.altadenominacion.nombreReporteJasper = '4/formulario_billetes_altadenominacion.jasper';
    this.altadenominacion.nombreArchivo = 'FORMULARIO_BILLETES_ALTA_DENOMINACION';

    // Agregar parametros
    this.altadenominacion.parametros.coperacion = this.numerocueenta;
    this.altadenominacion.parametros.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal.toString(); // Nombre de la sucursal
    this.altadenominacion.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
    this.altadenominacion.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    this.altadenominacion.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

    if (!this.imprimeAltaDenominacion) {
      if (this.billetes.lregistros != null && this.billetes) {
        this.altadenominacion.parametros.efectivo = this.obtenerMontoAltaDenominacion(this.billetes.lregistros);
      }
    }
    this.altadenominacion.parametros.origenFondos = this.rqMantenimiento.origendenominacion;
    this.altadenominacion.parametros.destinoFondos = this.rqMantenimiento.destinodenominacion;
    this.altadenominacion.parametros.ldenominaciones = this.obtenerDenominacion(this.billetes.lregistros);
    this.altadenominacion.parametros.identipersonatran = '';
    this.altadenominacion.parametros.nombrepersonatran = '';
    if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
      this.altadenominacion.parametros.identipersonatran = this.rqMantenimiento.identipersonatran;
      this.altadenominacion.parametros.nombrepersonatran = this.rqMantenimiento.nombrepersonatran;
    }
    this.imprimeAltaDenominacion = true;
    this.altadenominacion.generaReporteCore();
  }

  obtenerDenominacion(lDenominacion: any): any {
    if (lDenominacion == null) {
      return [];
    }
    if (!Array.isArray(lDenominacion)) {
      return [];
    }

    const DENOMINACIONES_PERMITIDAS = [12, 13];

    return lDenominacion.filter(dato => {
      // Verificamos que el item tenga la propiedad cdenominacion
      if (typeof dato?.cdenominacion !== 'number') {
        return false;
      }

      // Comprobamos si está en las denominaciones permitidas
      return DENOMINACIONES_PERMITIDAS.includes(dato.cdenominacion);
    });
  }

  obtenerMontoAltaDenominacion(lbilletesAltDenominacion: any) {
    if (lbilletesAltDenominacion == null) {
      return 0;
    }
    if (!Array.isArray(lbilletesAltDenominacion)) {
      return 0;
    }
    //cdenominacion: valor de la denominacion
    const equivalencias = { 13: 100, 12: 50 };

    const sumaTotal = lbilletesAltDenominacion.filter(item => item && typeof item === "object" && "cdenominacion" in item)
      .map(item => {
        const cdenominacion = item.cdenominacion;
        return equivalencias[cdenominacion] || 0; // Si no hay equivalencia se suma 0
      })
      .reduce((suma, valor) => suma + valor, 0);

    return sumaTotal.toString();
  }

}
